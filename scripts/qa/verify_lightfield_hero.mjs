import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {startCollectorServer} from '../dev_server.mjs';
const require=createRequire(process.env.COLLECTOR_QA_MODULES||import.meta.url),{chromium}=require('playwright'),{PNG}=require('pngjs');
const out=new URL('../../.showcase-qa/showcase-v5/',import.meta.url);await mkdir(out,{recursive:true});
const{server,url}=await startCollectorServer({port:0});const browser=await chromium.launch({channel:'chrome',headless:true});
const origin=process.env.COLLECTOR_PORTFOLIO_ORIGIN||url,prefix=process.env.COLLECTOR_PORTFOLIO_ORIGIN?'public-':'';
const result={origin,frames:[],contrast:[],errors:[]};
function compare(a,b){a=PNG.sync.read(a);b=b&&PNG.sync.read(b);let red=0,cool=0,changed=0;for(let i=0;i<a.data.length;i+=16){let[r,g,v]=a.data.subarray(i,i+3);if(r>g*1.8&&r>v*1.25&&r>40)red++;if(g>r*1.1&&v>r*1.15&&v>35)cool++;if(b&&Math.abs(r-b.data[i])+Math.abs(g-b.data[i+1])+Math.abs(v-b.data[i+2])>10)changed++;}return{red,cool,changed:changed/(a.data.length/16)};}
const linear=x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4;
const lum=(r,g,b)=>.2126*linear(r)+.7152*linear(g)+.0722*linear(b);
try{
 for(const width of[1440,390]){
  const p=await browser.newPage({viewport:{width,height:width===1440?900:844},deviceScaleFactor:1});p.on('pageerror',e=>result.errors.push(e.message));
  await p.goto(origin+'showcase/');await p.locator('.hero-art.is-live canvas').waitFor();
  const art=p.locator('.hero-art'),a=await art.screenshot();await p.waitForTimeout(650);const b=await art.screenshot();
  const metric=compare(a,b);assert.ok(metric.red>500&&metric.cool>50,JSON.stringify(metric));assert.ok(metric.changed>.001,JSON.stringify(metric));
  const r=await art.boundingBox();await p.mouse.move(r.x+r.width*.8,r.y+r.height*.25);await p.waitForTimeout(400);
  await p.locator('.motion-toggle').click();await p.waitForTimeout(100);const freeze=await art.screenshot();
  await p.mouse.move(r.x+r.width*.2,r.y+r.height*.65);await p.waitForTimeout(350);assert.equal(compare(freeze,await art.screenshot()).changed,0);
  const boxes=await p.locator('.hero h1,.hero-line,.hero-translation').evaluateAll(nodes=>nodes.map(e=>{const range=document.createRange();range.selectNodeContents(e);const r=range.getBoundingClientRect();return{text:e.textContent,rect:{x:r.x,y:r.y,width:r.width,height:r.height},color:getComputedStyle(e).color,large:parseFloat(getComputedStyle(e).fontSize)>=24};}));
  await p.locator('.hero-copy').evaluate(e=>e.style.visibility='hidden');const png=PNG.sync.read(await p.screenshot());
  for(const box of boxes){let max=0;for(let y=Math.ceil(box.rect.y);y<box.rect.y+box.rect.height;y+=2)for(let x=Math.ceil(box.rect.x);x<box.rect.x+box.rect.width;x+=2){const i=(y*png.width+x)*4;max=Math.max(max,lum(...png.data.subarray(i,i+3)));}const color=box.color.match(/[\d.]+/g).slice(0,3).map(Number),ratio=(lum(...color)+.05)/(max+.05);assert.ok(ratio>=(box.large?3:4.5),JSON.stringify({width,text:box.text,ratio}));result.contrast.push({width,text:box.text,minimumRatio:ratio});}
  await p.locator('.hero-copy').evaluate(e=>e.style.visibility='');await p.screenshot({path:new URL(prefix+'hero-'+width+'.jpg',out).pathname,type:'jpeg',quality:93});
  result.frames.push({width,...metric,pauseIgnoresPointer:true});await p.close();
 }
 assert.deepEqual(result.errors,[]);await writeFile(new URL(prefix+'lightfield-results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await browser.close();await new Promise(r=>server.close(r));}
