import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {startCollectorServer} from '../dev_server.mjs';
const {chromium}=createRequire(process.env.COLLECTOR_QA_MODULES||import.meta.url)('playwright');
const out=new URL(process.env.COLLECTOR_QA_ARTIFACTS||'../../.showcase-qa/showcase-v7/sections/',import.meta.url);await mkdir(out,{recursive:true});
const protectedFiles={
 'showcase/hero-scene.mjs':'29f581170de7e35a3296f2c1a34b4fee217dd606204a96641a8e444e521a7f5e',
 'assets/collector-mark.svg':'c27186449197c002f990b716a869d6218e8e99c49d83eba064b371275fce9d67',
 'data/collection.json':'e1e1a2e66170356a9ad0e4bac5074ede2c8a276938cc407f77b18d3fbeadacb0'
};
for(const[file,hash]of Object.entries(protectedFiles))assert.equal(createHash('sha256').update(await readFile(new URL('../../'+file,import.meta.url))).digest('hex'),hash,file);
const {server,url}=await startCollectorServer({port:0});const origin=process.env.COLLECTOR_PORTFOLIO_ORIGIN||url;
const browser=await chromium.launch({channel:'chrome',headless:true});const result={origin,layouts:[],checks:[],errors:[],httpErrors:[]};
try{
 for(const width of [1440,1301,1935,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});
  page.on('pageerror',e=>result.errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)result.httpErrors.push(r.url());});
  await page.goto(origin+'showcase/',{waitUntil:'domcontentloaded'});await page.locator('.hero-art canvas').waitFor();await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.hero').evaluate(e=>Math.round(e.getBoundingClientRect().bottom)),900);
  assert.equal(await page.locator('h1').textContent(),'Design Collector');
  for(const selector of ['.featured-browser','.hero-foot','.collection-link','.text-link','.workflow-section','.storage-section','.signal-rail','.film-meta','.tour-proof','.stage-meta'])assert.equal(await page.locator(selector).count(),0,'removed '+selector);
  assert.equal(await page.locator('header .launch,main a.launch').count(),3,'only three prominent product entries');
  const typography=await page.evaluate(()=>({heading:getComputedStyle(document.querySelector('#overview h2')).fontFamily,body:getComputedStyle(document.body).fontFamily,manrope:[...document.fonts].filter(f=>f.family==='Manrope').map(f=>f.status)}));
  assert.match(typography.heading,/Manrope/);assert.match(typography.body,/^Inter/);assert.ok(typography.manrope.includes('loaded'));
  const summary=page.locator('.faq-list summary');await summary.nth(0).click();assert.equal(await page.locator('.faq-list details').nth(0).getAttribute('open'),'');
  await summary.nth(1).focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.faq-list details[open]').count(),1);await summary.nth(1).click();
  if(width<=850){
   const menu=page.locator('.menu-toggle');await menu.click();assert.equal(await page.locator('#product-nav a:visible').count(),4);
   await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');
   await menu.click();await page.locator('#product-nav a').last().click();assert.equal(await menu.getAttribute('aria-expanded'),'false');
   await menu.click();await page.locator('#faq h2').click();assert.equal(await menu.getAttribute('aria-expanded'),'false');
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow '+width);
  result.layouts.push({width,typography,productEntries:3,noOverflow:true,mobileMenu:width<=850});
  if(width!==768){
   await page.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});});await page.waitForTimeout(700);
   await page.screenshot({path:new URL('full-'+width+'.jpg',out).pathname,fullPage:true,type:'jpeg',quality:90});
   if(width===1440||width===390)for(const id of ['overview','collection','film','faq']){
    await page.locator('#'+id).scrollIntoViewIfNeeded();await page.waitForTimeout(700);
    await page.screenshot({path:new URL(id+'-'+width+'.jpg',out).pathname,type:'jpeg',quality:90});
   }
  }
  await page.close();
 }
 const zoom=await browser.newPage({viewport:{width:1280,height:900}});await zoom.goto(origin+'showcase/');await zoom.evaluate(()=>document.documentElement.style.zoom='2');await zoom.evaluate(()=>document.fonts.ready);
 assert.equal(await zoom.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'200percent zoom');await zoom.close();
 result.checks.push('protected shader/logo/JSON unchanged','removed redundant gallery, small links, Hero notes and abstract illustration','actual Manrope display and Inter body fonts loaded across six widths including supplied1301/1935','native FAQ, mobile navigation, three clear product entries and200percent zoom');
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.httpErrors,[]);
 await writeFile(new URL(process.env.COLLECTOR_PORTFOLIO_ORIGIN?'public-results.json':'results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}catch(e){await writeFile(new URL('failure.json',out),JSON.stringify({...result,error:e.stack},null,2));throw e;}finally{await browser.close();await new Promise(r=>server.close(r));}
