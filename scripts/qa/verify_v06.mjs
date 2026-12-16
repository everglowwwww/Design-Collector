import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { BUILTINS } from '../../library/materials.mjs';
import { EXTENDED_MATERIALS } from '../../library/extended-materials.mjs';

// QA-only packages live outside the application dependency tree.
const require = createRequire(process.env.COLLECTOR_QA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const out = new URL('../../.showcase-qa/v06/', import.meta.url);
mkdirSync(out, {recursive:true});
const origin = process.env.COLLECTOR_QA_ORIGIN || 'http://127.0.0.1:8098';
const url = origin + '/library/component-library.html';
const collectionPath = new URL('../../data/collection.json',import.meta.url);
const digest = () => createHash('sha256').update(readFileSync(collectionPath)).digest('hex');
const before = digest(), errors = [], results = { desktop:[], mobile:[], interactions:[], entry:{} };
const browser = await chromium.launch({ ...(process.env.COLLECTOR_CHROME ? {executablePath:process.env.COLLECTOR_CHROME} : {channel:'chrome'}), headless:true });

function pixels(buffer, other) {
  const a=PNG.sync.read(buffer),b=other&&PNG.sync.read(other);let changed=0;const colors=new Set();
  for(let i=0;i<a.data.length;i+=16){colors.add((a.data[i]>>4)*256+(a.data[i+1]>>4)*16+(a.data[i+2]>>4));if(b&&Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>20)changed++;}
  return {colors:colors.size,changed:other?changed/(a.data.length/16):null};
}

async function frame(page,id) {
  await page.evaluate(id => {location.hash='material/'+id;},id);
  const name=[...BUILTINS,...JSON.parse(readFileSync(collectionPath)).materials].find(m=>m.id===id).name;
  await page.waitForFunction(name=>document.querySelector('#detail-view h1')?.textContent===name,name);
  await page.waitForSelector('#preview-stage .preview-shell[data-status="ready"]',{timeout:20000});
  const handle=await page.locator('#preview-stage iframe').elementHandle();
  const f=await handle.contentFrame();
  await f.waitForFunction(() => [...document.images].every(i=>i.complete),null,{timeout:15000});
  if(await f.locator('canvas[data-assets]').count()) await f.waitForFunction(()=>document.querySelector('canvas[data-assets]').dataset.assets!=='loading',null,{timeout:15000});
  return f;
}

try {
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(url); await page.waitForSelector('.material-card');
  await page.waitForTimeout(2100);
  assert.equal(await page.locator('#all-count').textContent(),'80');
  assert.equal(await page.locator('#mine-count').textContent(),'6');
  assert.equal(await page.locator('.material-card').count(),80);
  const mounted=await page.locator('.preview-cell iframe').count();
  assert.ok(mounted<20,'lazy mounting must not run all 80 previews');
  results.catalog={count:80,mounted,zeroOverflow:await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)};
  await page.screenshot({path:new URL('catalog-desktop.png',out).pathname});

  await page.locator('#replay-entry').click();
  await page.waitForTimeout(480);
  assert.equal(await page.locator('.brand-arrival .mark-leaf').count(),4);
  const entryA=await page.screenshot({path:new URL('entry-assembly.png',out).pathname});
  results.entry.pointerEvents=await page.locator('.brand-veil').evaluate(e=>getComputedStyle(e).pointerEvents);
  assert.equal(results.entry.pointerEvents,'none');
  await page.waitForTimeout(650);
  const entryB=await page.screenshot({path:new URL('entry-docking.png',out).pathname});
  results.entry.pixels=pixels(entryA,entryB);
  await page.waitForTimeout(1000);
  assert.equal(await page.locator('.brand-arrival,.brand-veil').count(),0);
  await page.reload();await page.waitForSelector('.material-card');
  assert.equal(await page.locator('.brand-arrival').count(),0);
  results.entry.once=true;
  await page.locator('#replay-entry').click();
  await page.setViewportSize({width:1438,height:1000});
  await page.waitForSelector('.brand-arrival',{state:'detached'});
  assert.equal(await page.locator('.brand-arrival,.brand-veil').count(),0);
  await page.setViewportSize({width:1440,height:1000});
  results.entry.resizeCleanup=true;

  const custom=JSON.parse(readFileSync(collectionPath)).materials;
  for(const m of [...BUILTINS,...custom]){
    const f=await frame(page,m.id);
    const broken=await f.evaluate(()=>[...document.images].filter(i=>!i.naturalWidth).length);
    assert.equal(broken,0,m.id+' broken image');
    const assets=await f.locator('canvas[data-assets]').count()?await f.locator('canvas[data-assets]').getAttribute('data-assets'):null;
    assert.notEqual(assets,'error',m.id+' canvas photo');
    if(EXTENDED_MATERIALS.some(x=>x.id===m.id)){
      await page.waitForTimeout(140);
      const a=await page.locator('#preview-stage').screenshot({path:new URL(m.id+'.png',out).pathname});
      const stat=pixels(a);assert.ok(stat.colors>8,m.id+' blank preview');
      if(m.kind==='react'){
        await page.waitForTimeout(260);const b=await page.locator('#preview-stage').screenshot();
        stat.changed=pixels(a,b).changed;assert.ok(stat.changed>.0005,m.id+' frozen shader');
        await f.locator('[role=button]').click();
        assert.equal(await f.locator('[role=button]').getAttribute('aria-pressed'),'true');
      }
      results.desktop.push({id:m.id,status:'ready',...stat});
    }else results.desktop.push({id:m.id,status:'ready'});
    process.stdout.write(m.id+' ready\n');
  }

  let f=await frame(page,'elastic-tabs');
  await f.getByRole('tab',{name:'Form',exact:true}).focus();await page.keyboard.press('ArrowRight');
  assert.equal(await f.getByRole('tab',{name:'Motion',exact:true}).getAttribute('aria-selected'),'true');
  assert.match(await f.locator('[role=tabpanel]').textContent(),/MOTION/);results.interactions.push('tabs keyboard');
  f=await frame(page,'radial-selector');await f.getByRole('button',{name:'选择 03'}).click();assert.equal(await f.locator('output').textContent(),'03');results.interactions.push('radial select');
  f=await frame(page,'image-compare');await f.locator('input').fill('75');assert.equal(await f.locator('.compare').evaluate(e=>e.style.getPropertyValue('--split')),'75%');results.interactions.push('image compare range');
  f=await frame(page,'shutter-navigation');await f.locator('button').click();assert.equal(await f.locator('nav').evaluate(e=>e.inert),false);await page.keyboard.press('Escape');assert.equal(await f.locator('nav').evaluate(e=>e.inert),true);results.interactions.push('menu open escape');
  f=await frame(page,'liquid-checkbox');await f.locator('input').focus();await page.keyboard.press('Space');assert.equal(await f.locator('input').isChecked(),true);results.interactions.push('checkbox keyboard');
  f=await frame(page,'peel-sticker');await f.locator('button').click();assert.equal(await f.locator('.back').isVisible(),true);assert.equal(await f.locator('.front').isVisible(),false);results.interactions.push('sticker flip');
  f=await frame(page,'aperture-control');await f.locator('input').fill('90');assert.equal(await f.locator('.aperture').evaluate(e=>e.style.getPropertyValue('--open')),'90');results.interactions.push('aperture range');
  f=await frame(page,'expanding-contact');await f.locator('button').click();assert.equal(await f.locator('#contact-info').isVisible(),true);results.interactions.push('contact expand');
  f=await frame(page,'swatch-composer');await f.getByRole('button',{name:'Vermilion',exact:true}).click();assert.equal(await f.getByRole('button',{name:'Vermilion',exact:true}).getAttribute('aria-pressed'),'true');results.interactions.push('swatch select');
  f=await frame(page,'split-flap-type');await f.locator('button').click();assert.equal((await f.locator('b').allTextContents()).join(''),'KEEP');results.interactions.push('flap words');

  const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  mobile.on('pageerror',e=>errors.push('mobile '+e.message));
  await mobile.goto(url);await mobile.waitForSelector('.material-card');await mobile.waitForTimeout(2000);
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.screenshot({path:new URL('catalog-mobile.png',out).pathname});
  for(const m of EXTENDED_MATERIALS){
    const f=await frame(mobile,m.id);
    const overflow=await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
    assert.equal(overflow,false,m.id+' mobile shell overflow');
    const body=await f.evaluate(()=>({width:innerWidth,scroll:document.body.scrollWidth}));
    const hostWidth=await mobile.locator('#preview-stage iframe').evaluate(e=>e.clientWidth);
    assert.ok(Math.abs(hostWidth-body.width)<=1,m.id+' iframe emulation scale mismatch');
    results.mobile.push({id:m.id,status:'ready',...body});
    if(['velocity-tunnel','type-pressure','aperture-control','peel-sticker','circular-typeset'].includes(m.id)) await mobile.screenshot({path:new URL(m.id+'-mobile.png',out).pathname});
  }
  await mobile.locator('#replay-entry').click();await mobile.waitForTimeout(500);await mobile.screenshot({path:new URL('entry-mobile.png',out).pathname});await mobile.waitForTimeout(1600);

  const reduced=await browser.newPage({viewport:{width:1000,height:800},reducedMotion:'reduce'});
  await reduced.goto(url);await reduced.waitForSelector('.material-card');assert.equal(await reduced.locator('.brand-arrival,.brand-veil').count(),0);
  await reduced.locator('#replay-entry').click();assert.equal(await reduced.locator('.brand-arrival').count(),0);
  await frame(reduced,'velocity-tunnel');const a=await reduced.locator('#preview-stage').screenshot();await reduced.waitForTimeout(300);const b=await reduced.locator('#preview-stage').screenshot();assert.equal(pixels(a,b).changed,0);results.entry.reducedMotion=true;
  const still=await reduced.locator('#preview-stage').elementHandle();assert.ok(still);
  await page.evaluate(()=>{location.hash='';});await page.waitForSelector('.material-card');await page.locator('#replay-entry').click();await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.brand-arrival,.brand-veil').count(),0);results.entry.liveMotionChange=true;

  const dist=await browser.newPage({viewport:{width:1440,height:1000}});
  await dist.goto(origin+'/dist/library/component-library.html');await dist.waitForSelector('.material-card');assert.equal(await dist.locator('#all-count').textContent(),'80');
  await frame(dist,'velocity-tunnel');results.dist={count:80,shader:'ready',badge:await dist.locator('#project-badge').textContent()};
  assert.equal(digest(),before,'project JSON must remain byte-identical');
  results.jsonSHA256=before;results.errors=errors;
  assert.deepEqual(errors,[]);
  writeFileSync(new URL('results.json',out),JSON.stringify(results,null,2)+'\n');
  console.log(JSON.stringify({desktop:results.desktop.length,mobile:results.mobile.length,interactions:results.interactions.length,errors,entry:results.entry}));
} catch(error){
  results.error=error.stack;results.errors=errors;writeFileSync(new URL('results.json',out),JSON.stringify(results,null,2)+'\n');throw error;
} finally { await browser.close(); }
