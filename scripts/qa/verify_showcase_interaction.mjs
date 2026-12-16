import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { startCollectorServer } from '../dev_server.mjs';
const require=createRequire(process.env.COLLECTOR_QA_MODULES||import.meta.url);
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const out=new URL('../../.showcase-qa/showcase-v4/',import.meta.url);await mkdir(out,{recursive:true});
const hash=async()=>createHash('sha256').update(await readFile(new URL('../../data/collection.json',import.meta.url))).digest('hex');
const before=await hash(),{server,url}=await startCollectorServer({port:0});
const browser=await chromium.launch({channel:'chrome',headless:true});
const result={candidates:[],checks:[],errors:[],consoleErrors:[]};
function watch(p){p.on('pageerror',e=>result.errors.push(e.message));p.on('console',e=>{if(e.type()==='error')result.consoleErrors.push(e.text());});}
function pixels(a,b){const x=PNG.sync.read(a),y=b&&PNG.sync.read(b);let lit=0,change=0;for(let i=0;i<x.data.length;i+=16){if(x.data[i]+x.data[i+1]+x.data[i+2]>140)lit++;if(y&&Math.abs(x.data[i]-y.data[i])+Math.abs(x.data[i+1]-y.data[i+1])+Math.abs(x.data[i+2]-y.data[i+2])>15)change++;}return{lit,changed:change/(x.data.length/16)};}
try{
 const p=await browser.newPage({viewport:{width:1440,height:940},deviceScaleFactor:1});watch(p);
 await p.goto(url+'showcase/previews/hero-options.html');await p.locator('[data-ready=true]').nth(2).waitFor();
 await p.waitForTimeout(500);
 for(let i=0;i<3;i++){
  const scene=p.locator('.scene').nth(i),a=await scene.screenshot();await p.waitForTimeout(450);const b=await scene.screenshot();
  const metric=pixels(a,b);assert.ok(metric.lit>150,JSON.stringify({i,metric}));assert.ok(metric.changed>.0001,JSON.stringify({i,metric}));
  result.candidates.push({option:['A','B','C'][i],...metric});
 }
 await p.screenshot({path:new URL('hero-options.jpg',out).pathname,type:'jpeg',quality:94});
 for(let i=0;i<3;i++)await p.locator('article').nth(i).screenshot({path:new URL('option-'+['A','B','C'][i]+'.jpg',out).pathname,type:'jpeg',quality:94});
 await p.locator('.pause').click();await p.waitForTimeout(100);
 const frozen=await p.locator('.scene').nth(1).screenshot();await p.waitForTimeout(350);assert.equal(pixels(frozen,await p.locator('.scene').nth(1).screenshot()).changed,0);
 await p.getByRole('button',{name:'放大方案C'}).click();assert.ok(await p.locator('[data-option=C]').isVisible());assert.equal(await p.locator('[data-option=A]').isVisible(),false);
 await p.locator('.view-toggle').click();assert.equal(await p.locator('article:visible').count(),3);
 await p.setViewportSize({width:390,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await p.screenshot({path:new URL('options-mobile.jpg',out).pathname,type:'jpeg',quality:90,fullPage:true});
 await p.close();result.checks.push('three real animated candidates, nonblank frames, pause, expanded selection and mobile layout');
 for(const width of [1440,390]){
  const q=await browser.newPage({viewport:{width,height:900}});watch(q);await q.goto(url+'showcase/');await q.locator('.hero-art canvas').waitFor();
  await q.locator('#overview').scrollIntoViewIfNeeded();await q.locator('[data-step="0"]').click();await q.locator('.section-heading').first().click();
  const start=Date.now();await q.waitForFunction(()=>document.querySelector('[data-step="1"]').getAttribute('aria-selected')==='true',null,{timeout:5000});
  const elapsed=Date.now()-start;assert.ok(elapsed>2400&&elapsed<4600,'timing '+elapsed);result.checks.push(width+'px feature cycle '+elapsed+'ms');
  if(width===1440){
   const panel=q.locator('.product-window');const r=await panel.boundingBox();
   await q.mouse.move(r.x+r.width*.85,r.y+r.height*.25);await q.waitForTimeout(700);
   const tilted=await panel.evaluate(e=>getComputedStyle(e).transform);assert.ok(tilted.includes('matrix3d'),tilted);
   await q.screenshot({path:new URL('pointer-desktop.jpg',out).pathname,type:'jpeg',quality:90});
   await q.locator('.motion-toggle').click();await q.waitForTimeout(50);const stable=await panel.evaluate(e=>getComputedStyle(e).transform);
   await q.mouse.move(r.x+r.width*.15,r.y+r.height*.5);await q.waitForTimeout(250);assert.equal(await panel.evaluate(e=>getComputedStyle(e).transform),stable);
   await q.locator('.motion-toggle').click();
   const top=await q.locator('#overview').evaluate(e=>e.getBoundingClientRect().top+scrollY);
   await q.evaluate(y=>scrollTo({top:y-innerHeight*.75,behavior:'instant'}),top);await q.waitForTimeout(750);
   const clipA=await panel.evaluate(e=>getComputedStyle(e).clipPath);
   await q.evaluate(y=>scrollTo({top:y-innerHeight*.1,behavior:'instant'}),top);await q.waitForTimeout(750);
   const clipB=await panel.evaluate(e=>getComputedStyle(e).clipPath);assert.notEqual(clipA,clipB);
   await q.emulateMedia({reducedMotion:'reduce'});await q.waitForFunction(()=>document.querySelector('.motion-toggle').disabled);
   const reduced=await panel.evaluate(e=>getComputedStyle(e).transform);await q.mouse.move(1100,420);await q.waitForTimeout(250);assert.equal(await panel.evaluate(e=>getComputedStyle(e).transform),reduced);
   result.checks.push('pointer tilt, pause freezes input, scroll-linked crop, live reduced-motion cleanup');
  }
  assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await q.close();
 }
 assert.equal(await hash(),before);assert.deepEqual(result.errors,[]);assert.deepEqual(result.consoleErrors,[]);
 await assert.rejects(readFile(new URL('../../dist/showcase/previews/hero-options.html',import.meta.url)));
 result.collectionSHA256=before;await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}catch(e){result.failure=e.stack;await writeFile(new URL('failure.json',out),JSON.stringify(result,null,2));throw e;}
finally{await browser.close();await new Promise(r=>server.close(r));}
