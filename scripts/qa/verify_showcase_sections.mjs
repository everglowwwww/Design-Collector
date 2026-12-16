import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {startCollectorServer} from '../dev_server.mjs';
import {previewDocument} from '../../library/preview.mjs';
import {railSource} from '../../showcase/rail-demo.mjs';
const {chromium}=createRequire(process.env.COLLECTOR_QA_MODULES||import.meta.url)('playwright');
const out=new URL(process.env.COLLECTOR_QA_ARTIFACTS||'../../.showcase-qa/showcase-v6/sections/',import.meta.url);await mkdir(out,{recursive:true});
const sha=v=>createHash('sha256').update(v).digest('hex');
const protectedFiles={
 'showcase/hero-scene.mjs':'29f581170de7e35a3296f2c1a34b4fee217dd606204a96641a8e444e521a7f5e',
 'assets/collector-mark.svg':'c27186449197c002f990b716a869d6218e8e99c49d83eba064b371275fce9d67',
 'data/collection.json':'e1e1a2e66170356a9ad0e4bac5074ede2c8a276938cc407f77b18d3fbeadacb0',
 heroHTML:'b2f231570908c23141c49e127f88a737f7c08c1a5a63776d327a14fc112e634a'
};
for(const[file,hash]of Object.entries(protectedFiles)){
 const bytes=await readFile(new URL('../../'+(file==='heroHTML'?'showcase/index.html':file),import.meta.url));
 assert.equal(sha(file==='heroHTML'?bytes.toString().match(/    <section class="hero"[\s\S]*?<\/section>/)[0]:bytes),hash,file+' preserved');
}
const {server,url}=await startCollectorServer({port:0});const origin=process.env.COLLECTOR_PORTFOLIO_ORIGIN||url;
const browser=await chromium.launch({channel:'chrome',headless:true});const result={origin,layouts:[],checks:[],errors:[],httpErrors:[]};
try{
 const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
 for(const width of [1440,1148,768,390,320]){
  const page=await context.newPage();await page.setViewportSize({width,height:900});
  page.on('pageerror',e=>result.errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)result.httpErrors.push(r.url());});
  await page.goto(origin+'showcase/',{waitUntil:'domcontentloaded'});await page.locator('.hero-art canvas').waitFor();await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.hero').evaluate(e=>Math.round(e.getBoundingClientRect().bottom)),900);
  await page.locator('#collection').scrollIntoViewIfNeeded();
  for(const group of ['motion','type','interface']){
   await page.locator('[data-filter='+group+']').click();assert.equal(await page.locator('.feature-tile:visible').count(),3);
   await page.waitForFunction(()=>[...document.querySelectorAll('.feature-tile:not([hidden]) img')].every(i=>i.complete&&i.naturalWidth===720));
   if(width===1440||width===390)await page.locator('.featured-browser').screenshot({path:new URL('gallery-'+group+'-'+width+'.jpg',out).pathname,type:'jpeg',quality:88});
  }
  await page.locator('[data-filter=interface]').press('Home');assert.equal(await page.locator('[data-filter=motion]').getAttribute('aria-selected'),'true');
  await page.locator('[data-filter=motion]').press('ArrowRight');assert.equal(await page.locator('[data-filter=type]').getAttribute('aria-selected'),'true');
  await page.locator('[data-filter=type]').press('End');assert.equal(await page.locator('[data-filter=interface]').getAttribute('aria-selected'),'true');
  await page.locator('[data-storage=browser]').click();assert.match(await page.locator('#storage-panel').innerText(),/没有账号云同步/);
  await page.locator('[data-storage=browser]').press('ArrowLeft');assert.match(await page.locator('#storage-panel').innerText(),/项目 JSON/);
  const rail=page.locator('.demo-stage .signal-rail button');await rail.nth(1).click();assert.equal(await rail.nth(1).getAttribute('aria-pressed'),'true');
  await rail.nth(1).press('ArrowRight');assert.equal(await rail.nth(2).getAttribute('aria-pressed'),'true');
  await page.waitForTimeout(500);
  const clipped=await rail.evaluateAll(nodes=>nodes.some(b=>{const s=b.querySelector('span');return s.getBoundingClientRect().right>b.getBoundingClientRect().right-3;}));assert.equal(clipped,false,'rail labels fit at '+width);
  await page.locator('.copy-example').click();await page.waitForFunction(()=>document.querySelector('.copy-status').textContent.includes('已复制'));
  const copied=await page.evaluate(()=>navigator.clipboard.readText());assert.equal(copied,railSource);
  const summary=page.locator('.faq-list summary');await summary.nth(0).click();assert.equal(await page.locator('.faq-list details').nth(0).getAttribute('open'),'');
  await summary.nth(1).focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.faq-list details').nth(1).getAttribute('open'),'');
  assert.equal(await page.locator('.faq-list details[open]').count(),1);await summary.nth(1).click();
  if(width<=850){
   const menu=page.locator('.menu-toggle');await menu.click();assert.equal(await page.locator('#product-nav a:visible').count(),4);
   await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');
   await menu.click();await page.locator('#product-nav a').last().click();assert.equal(await menu.getAttribute('aria-expanded'),'false');
   await menu.click();await page.locator('#faq h2').click();assert.equal(await menu.getAttribute('aria-expanded'),'false');
  }
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false,'no overflow '+width);
  result.layouts.push({width,overflow,filters:true,storage:true,rail:true,clipboard:true,faq:true,mobileMenu:width<=850});
  if([1440,1148,390,320].includes(width)){
   await page.locator('[data-filter=motion]').click();
   await page.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});});await page.waitForTimeout(700);
   await page.screenshot({path:new URL('full-'+width+'.jpg',out).pathname,fullPage:true,type:'jpeg',quality:88});
   for(const id of ['overview','collection','workflow','storage','faq']){
    await page.locator('#'+id).scrollIntoViewIfNeeded();await page.waitForTimeout(700);
    await page.screenshot({path:new URL(id+'-'+width+'.jpg',out).pathname,type:'jpeg',quality:88});
   }
  }
  await page.close();
 }
 const demo=await context.newPage();await demo.goto(origin+'showcase/');
 await demo.setContent('<iframe sandbox="allow-scripts" style="width:600px;height:300px"></iframe>');
 await demo.locator('iframe').evaluate((f,doc)=>f.srcdoc=doc,previewDocument({kind:'html',html:railSource,css:'',js:''},{runtimeURL:origin+'assets/preview-runtime.js'}));
 const frame=await(await demo.locator('iframe').elementHandle()).contentFrame();await frame.locator('.signal-rail button').nth(2).click();
 assert.equal(await frame.locator('.signal-rail button').nth(2).getAttribute('aria-pressed'),'true');
 await frame.locator('.signal-rail button').nth(2).press('ArrowLeft');assert.equal(await frame.locator('.signal-rail button').nth(1).getAttribute('aria-pressed'),'true');await demo.close();
 result.checks.push('Hero, light-field, FOLIO logo and canonical JSON hashes unchanged','five responsive sizes with real category images, keyboard filters, truthful storage tabs, copy, FAQ and mobile navigation','copied complete HTML example runs and accepts keyboard input in application sandbox');
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.httpErrors,[]);
 await writeFile(new URL(process.env.COLLECTOR_PORTFOLIO_ORIGIN?'public-results.json':'results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}catch(e){await writeFile(new URL('failure.json',out),JSON.stringify({...result,error:e.stack},null,2));throw e;}finally{await browser.close();await new Promise(r=>server.close(r));}
