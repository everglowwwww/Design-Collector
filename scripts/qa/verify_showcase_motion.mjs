import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { startCollectorServer } from '../dev_server.mjs';

const require = createRequire(process.env.COLLECTOR_QA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const out = new URL(process.env.COLLECTOR_QA_ARTIFACTS || '../../.showcase-qa/showcase-v3/', import.meta.url);
await mkdir(out, { recursive: true });
const digest = async () => createHash('sha256').update(await readFile(new URL('../../data/collection.json', import.meta.url))).digest('hex');
const before = await digest();
const { server, url } = await startCollectorServer({ port: 0 });
const origin = process.env.COLLECTOR_PORTFOLIO_ORIGIN || url;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const result = { origin, layouts: [], checks: [], errors: [], httpErrors: [] };
function watch(page) {
  page.on('pageerror', e => result.errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(origin)) result.httpErrors.push(r.url()); });
}
async function open(page) {
  watch(page); await page.goto(origin + 'showcase/', { waitUntil: 'domcontentloaded' });
  await page.locator('.hero-art.is-live canvas').waitFor(); await page.evaluate(() => document.fonts.ready);
}
const active = page => page.locator('[data-step][aria-selected=true]').getAttribute('data-step');
const positions = page => page.locator('.marquee-track').evaluateAll(nodes => nodes.map(e => new DOMMatrix(getComputedStyle(e).transform).m41));
const shot = (page, name, fullPage = false) => page.screenshot({ path: new URL(name + '.jpg', out).pathname, type: 'jpeg', quality: 91, fullPage });

try {
  const sizes = process.env.COLLECTOR_PORTFOLIO_ORIGIN ? [[1440,900],[390,844]] : [[1440,900],[1920,1080],[2560,1440],[390,844],[320,740]];
  for (const [width,height] of sizes) {
    const p = await browser.newPage({ viewport: { width,height }, deviceScaleFactor: 1 }); await open(p);
    const layout = await p.evaluate(() => {
      const h = document.querySelector('.hero').getBoundingClientRect(), next = document.querySelector('#overview').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth > innerWidth, heroBottom: h.bottom, viewport: innerHeight, nextTop: next.top,
        title: document.querySelector('h1').textContent, size: getComputedStyle(document.querySelector('h1')).fontSize };
    });
    assert.equal(layout.overflow,false); assert.ok(Math.abs(layout.heroBottom-height)<=1); assert.ok(layout.nextTop>=height-1);
    assert.equal(layout.title,'Design Collector'); assert.equal(layout.size,width<=600?'30px':'44px');
    assert.equal(await p.locator('.walkthrough').evaluate(v=>v.paused),true,'film starts only in view');
    await shot(p,'hero-'+width); result.layouts.push({width,height,...layout});
    const ids = await p.locator('.marquee-group:not([aria-hidden]) > a').evaluateAll(nodes=>nodes.map(a=>a.hash));
    assert.equal(ids.length,20); assert.equal(new Set(ids).size,20);
    await p.locator('.marquee-window').scrollIntoViewIfNeeded();
    await p.waitForTimeout(300);
    // Freeze, sample both sides of the seam and prove no identical study is visible twice.
    await p.locator('.motion-toggle').click();
    const originalTransforms=await p.locator('.marquee-track').evaluateAll(tracks=>tracks.map(t=>t.style.transform));
    for (const phase of [0,.33,.73,.98]) {
      const visible = await p.locator('.marquee-track').evaluateAll((tracks,phase)=>tracks.flatMap(track=>{
        track.style.transform='translateX(-'+track.firstElementChild.getBoundingClientRect().width*phase+'px)';
        return [...track.querySelectorAll('a')].filter(a=>{const r=a.getBoundingClientRect();return r.right>0&&r.left<innerWidth;}).map(a=>a.hash);
      }),phase);
      assert.equal(new Set(visible).size,visible.length,`visible repeat at ${width}/${phase}`);
    }
    await p.locator('.marquee-track').evaluateAll((tracks,values)=>tracks.forEach((t,i)=>t.style.transform=values[i]),originalTransforms);
    await p.locator('.motion-toggle').click();
    if (width===1440) {
      await p.locator('.marquee-window').hover();await p.waitForTimeout(250); const x=await positions(p); await p.waitForTimeout(400); const y=await positions(p);
      assert.ok(y[0]<x[0]&&y[1]>x[1],'hover must not pause either row'); await shot(p,'collection');
      await p.locator('#overview').scrollIntoViewIfNeeded();
      const initial=await active(p); await p.waitForFunction(initial=>document.querySelector('[aria-selected=true][data-step]').dataset.step!==initial,initial,{timeout:8000});
      result.checks.push('in-view timed feature cycle without scrolling or input');
      assert.equal(await p.locator('[data-step]').count(),5);
      for(let i=0;i<5;i++) { await p.locator('[data-step]').nth(i).click(); await p.waitForTimeout(700); await shot(p,'feature-'+i); }
      await p.locator('[data-step="0"]').focus(); await p.keyboard.press('ArrowRight'); assert.equal(await active(p),'1');
      await p.waitForTimeout(5800); assert.equal(await active(p),'1','keyboard focus must keep selected content stable');
      await p.evaluate(()=>document.activeElement.blur());
      await p.locator('.story-playback').click(); const step=await active(p); await p.waitForTimeout(600); assert.equal(await active(p),step);
      await p.locator('.story-playback').click(); result.checks.push('manual tabs, keyboard/focus stability and dedicated demo pause');
      await p.locator('#film').scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>document.querySelector('.walkthrough').currentTime>.2,null,{timeout:25000});
      result.film=await p.locator('.walkthrough').evaluate(v=>({time:v.currentTime,duration:v.duration,muted:v.muted,controls:v.controls,loop:v.loop,width:v.videoWidth}));
      assert.equal(result.film.muted,true); assert.equal(result.film.loop,true); assert.equal(result.film.controls,true); assert.equal(result.film.width,1440); assert.equal(result.film.duration,12);
      await shot(p,'film');
      assert.equal(await p.locator('.motion-toggle').getAttribute('aria-pressed'),'false','global motion starts unpaused');
      await p.locator('.motion-toggle').click();
      await p.waitForFunction(()=>document.querySelector('.motion-toggle').getAttribute('aria-pressed')==='true'&&document.querySelector('.walkthrough').paused);
      await p.locator('.motion-toggle').click(); await p.waitForFunction(()=>!document.querySelector('.walkthrough').paused);
      await p.locator('.walkthrough').evaluate(v=>v.pause()); await p.waitForTimeout(100);
      await p.evaluate(()=>scrollBy(0,20)); await p.waitForTimeout(200); assert.equal(await p.locator('.walkthrough').evaluate(v=>v.paused),true,'respect manual native pause');
      await p.locator('.walkthrough').evaluate(v=>v.play());
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'})); await p.waitForTimeout(800);
      assert.equal(await p.locator('.walkthrough').evaluate(v=>v.paused),true);
      await p.locator('#film').scrollIntoViewIfNeeded();await p.waitForFunction(()=>!document.querySelector('.walkthrough').paused);
      result.checks.push('muted in-view native film autoplay, loop, global pause, native pause/resume and offscreen return');
    }
    if(width===390) {
      await p.locator('#overview').scrollIntoViewIfNeeded(); const initial=await active(p);
      await p.waitForFunction(initial=>document.querySelector('[aria-selected=true][data-step]').dataset.step!==initial,initial,{timeout:8000});
      await p.waitForTimeout(700); await shot(p,'feature-mobile');
      await p.evaluate(()=>{document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});document.querySelectorAll('img').forEach(i=>i.loading='eager');});
      await p.waitForTimeout(900); await shot(p,'page-mobile',true);
    }
    await p.close();
  }
  const guarded=await browser.newPage({viewport:{width:390,height:844}});watch(guarded);
  await guarded.addInitScript(()=>{
    window.__qaWheelObserved=false;window.__qaAnchorCalls=0;
    window.addEventListener('wheel',()=>window.__qaWheelObserved=true,{once:true});
    const original=Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView=function(...args){if(this.id==='film')window.__qaAnchorCalls++;return original.apply(this,args);};
  });
  let releaseImage;const imageGate=new Promise(resolve=>releaseImage=resolve);
  await guarded.route('**/showcase/media/hero-*.jpg',async route=>{await imageGate;await route.continue();});
  await guarded.goto(origin+'showcase/#film',{waitUntil:'domcontentloaded'});await guarded.locator('.hero-art canvas').waitFor();
  await guarded.mouse.move(190,400);await guarded.mouse.wheel(0,-3000);
  await guarded.waitForFunction(()=>window.__qaWheelObserved);
  // Settle the UA's in-flight smooth fragment scroll before checking our load handler.
  await guarded.evaluate(()=>scrollTo({top:0,behavior:'instant'}));const userScroll=await guarded.evaluate(()=>scrollY);
  releaseImage();await guarded.waitForLoadState('load');await guarded.waitForTimeout(450);
  const anchorState=await guarded.evaluate(()=>({afterLoadScroll:scrollY,appAnchorCalls:window.__qaAnchorCalls}));
  assert.equal(anchorState.appAnchorCalls,0,'app must not restore an initial anchor after user input');
  result.anchorIntent={userScroll,...anchorState};
  await guarded.close();result.checks.push('observed user wheel prevents application load-time anchor restoration; UA fragment motion recorded separately');
  const fresh=await browser.newPage({viewport:{width:390,height:844}});watch(fresh);
  await fresh.goto(origin+'showcase/#film',{waitUntil:'domcontentloaded'});
  await fresh.waitForFunction(()=>document.querySelector('.walkthrough').currentTime>.2,null,{timeout:25000});
  assert.equal(await fresh.locator('.walkthrough').evaluate(v=>v.muted),true);await fresh.close();
  result.checks.push('fresh anonymous page plays muted film with no prior user gesture');
  const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}); await open(reduced);
  await reduced.locator('#overview').scrollIntoViewIfNeeded(); await reduced.locator('[data-step="2"]').click(); const stable=await active(reduced);
  await reduced.waitForTimeout(800); assert.equal(await active(reduced),stable); assert.equal(await reduced.locator('.story-playback').isDisabled(),true);
  await reduced.locator('#film').scrollIntoViewIfNeeded(); await reduced.waitForTimeout(500); assert.equal(await reduced.locator('.walkthrough').evaluate(v=>v.paused),true);
  await reduced.locator('.film-play').click(); await reduced.waitForFunction(()=>document.querySelector('.walkthrough').currentTime>.1);
  await reduced.setViewportSize({width:420,height:844});await reduced.waitForTimeout(400);
  assert.equal(await reduced.locator('.walkthrough').evaluate(v=>v.paused),false,'resize preserves deliberate playback in reduced motion');
  await reduced.emulateMedia({reducedMotion:'no-preference'}); await reduced.waitForFunction(()=>!document.querySelector('.motion-toggle').disabled);
  await reduced.emulateMedia({reducedMotion:'reduce'}); await reduced.waitForFunction(()=>document.querySelector('.walkthrough').paused);
  await reduced.close(); result.checks.push('initial/live reduced motion: static features, explicit manual film playback');

  const viewer=await browser.newPage({viewport:{width:390,height:844}}); await open(viewer);
  for(const trigger of ['.hero-film','[data-captions]','.film-actions [data-cinema]:first-child']){
    await viewer.locator(trigger).click();
    await viewer.waitForFunction(()=>document.querySelector('.cinema video').currentTime>.1);
    const clip=viewer.locator('.cinema video');
    const demo=trigger==='[data-captions]';
    assert.equal(Math.round(await clip.evaluate(v=>v.duration)),demo?42:12);
    assert.equal(await clip.evaluate(v=>v.muted),false);
    assert.equal(await viewer.locator('.walkthrough').evaluate(v=>v.paused),true);
    if(demo) await viewer.waitForFunction(()=>document.querySelector('.cinema video').textTracks[0]?.mode==='showing' && document.querySelector('.cinema track').readyState===2);
    else assert.equal(await clip.locator('track').count(),0);
    await viewer.keyboard.press('Escape');
    await viewer.waitForFunction(()=>!document.querySelector('.cinema video').hasAttribute('src'));
  }
  await viewer.close();result.checks.push('unmuted 12s player from both entries, captioned 42s on demand, dialog cleanup');

  const blocked=await browser.newPage({viewport:{width:390,height:844}});
  await blocked.addInitScript(()=>{ const original=HTMLMediaElement.prototype.play; let once=true;
    HTMLMediaElement.prototype.play=function(){if(once){once=false;return Promise.reject(new DOMException('Autoplay denied','NotAllowedError'));}return original.call(this);}; });
  await open(blocked); await blocked.locator('#film').scrollIntoViewIfNeeded(); await blocked.waitForTimeout(600);
  assert.equal(await blocked.locator('.film-play').isVisible(),true); await blocked.locator('.film-play').click();
  await blocked.waitForFunction(()=>document.querySelector('.walkthrough').currentTime>.1); await blocked.close(); result.checks.push('browser autoplay rejection falls back to working manual playback');

  const fallback=await browser.newPage(); await fallback.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:original.call(this,type,...args);};});
  await fallback.goto(origin+'showcase/'); assert.equal(await fallback.locator('.hero-art.is-live').count(),0); assert.ok(await fallback.locator('.hero-poster').evaluate(i=>i.complete&&i.naturalWidth>0)); await fallback.close();
  const app=await browser.newPage();watch(app);await app.goto(origin+(process.env.COLLECTOR_PORTFOLIO_ORIGIN?'':'dist/')+'showcase/');
  await app.getByRole('link',{name:'打开 Design Collector',exact:true}).click();await app.locator('.material-card').first().waitFor();assert.equal(await app.locator('#all-count').textContent(),'80');
  await app.evaluate(()=>location.hash='material/chrome-knot');await app.locator('#preview-stage .preview-shell[data-status="ready"]').waitFor();await app.close();
  result.checks.push('WebGL poster fallback and built/public app link to 80-item catalog and working 3D');
  assert.equal(await digest(),before);assert.deepEqual(result.errors,[]);assert.deepEqual(result.httpErrors,[]);result.collectionSHA256=before;
  await writeFile(new URL(process.env.COLLECTOR_PORTFOLIO_ORIGIN?'public-results.json':'results.json',out),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
} catch(e) {result.error=e.stack;await writeFile(new URL('failure.json',out),JSON.stringify(result,null,2));throw e;}
finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
