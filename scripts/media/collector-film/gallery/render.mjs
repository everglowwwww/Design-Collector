// The film and the posters share the product's original Chrome Knot lighting rig.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { BUILTINS, CATEGORY_LABELS } from '../../../../library/materials.mjs';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const require=createRequire(process.env.COLLECTOR_MEDIA_MODULES || import.meta.url);
const {chromium}=require('playwright-core');
const three=dirname(require.resolve('three'));
const base=join(root,'.showcase-qa/作品集试样/橙色版');
const target=join(base,'静态图集');
const originals=join(target,'PNG');
await mkdir(originals,{recursive:true});
const items=BUILTINS.concat(JSON.parse(await readFile(join(root,'data/collection.json'),'utf8')).materials);
const categories=Object.entries(CATEGORY_LABELS).map(([id,title])=>[title,items.filter(m=>m.category===id).length]);
const study=items.find(m=>m.id==='chrome-knot');
const src=study.component;
const studio=src.slice(src.indexOf('const host='),src.indexOf('const reduced='))
  .replace('host=ref.current','host=document.createElement("div")')
  .replace('antialias:true','alpha:true,antialias:true')
  .replace('setClearColor(0x111315)','setClearColor(0x111315,0)');
if(!studio.includes('const forms='))throw Error('Check Chrome Knot studio');
const film=await readFile(new URL('../cut2/scene.js',import.meta.url),'utf8');
const plates=await readFile(new URL('plates.js',import.meta.url),'utf8');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage();
  page.on('pageerror',e=>console.error(e));
  await page.route('**/*',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'});
    if(/^\/three\.(core|module)\.js$/.test(path))return route.fulfill({path:join(three,path)});
    if(/^\/(showcase\/media\/studies\/[a-z-]+\.jpg|assets\/collector-mark\.svg)$/.test(path))return route.fulfill({path:join(root,path)});
    return route.abort();
  });
  await page.goto('http://archive.test/');
  await page.evaluate(`(async()=>{const THREE=await import('/three.module.js');${studio}\n${film}\n${plates}\n})()`);
  await page.evaluate(data=>window.setup(data),{study,categories,names:Object.fromEntries(items.map(m=>[m.id,m.name]))});
  for(const ext of ['png','webp'])await copyFile(join(base,'cover.'+ext),join(ext==='png'?originals:target,'01-cover.'+ext));
  for(const [i,name] of ['02-archive','03-preview','04-package','05-forma'].entries()){
    const data=await page.evaluate(n=>window.plate(n),i);
    for(const [ext,url] of Object.entries(data))await writeFile(join(ext==='png'?originals:target,name+'.'+ext),Buffer.from(url.split(',')[1],'base64'));
  }
} finally{await browser.close()}
