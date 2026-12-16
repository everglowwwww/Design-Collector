import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { startCollectorServer } from '../dev_server.mjs';
const require=createRequire(process.env.COLLECTOR_MEDIA_MODULES||import.meta.url);
const{chromium}=require('playwright');
const{server,url}=await startCollectorServer({port:0});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1});
 await page.goto(url+'api/status');
 await page.setContent('<!doctype html><style>html,body,#hero{margin:0;width:100%;height:100%;background:#08090b}canvas{display:block}</style><div id="hero"></div>');
 const bundle=await build({stdin:{contents:'import{createSculpture}from"./showcase/hero-scene.mjs";createSculpture(document.querySelector("#hero"));',resolveDir:fileURLToPath(new URL('../../',import.meta.url))},bundle:true,write:false,format:'iife'});
 await page.addScriptTag({content:bundle.outputFiles[0].text});await page.waitForSelector('#hero.is-live canvas');
 await page.screenshot({path:new URL('../../showcase/media/hero-lightfield.jpg',import.meta.url).pathname,type:'jpeg',quality:95});
 await writeFile(new URL('../../showcase/media/hero-lightfield.origin.json',import.meta.url),JSON.stringify({file:'hero-lightfield.jpg',source:'Actual Chromium render of independently authored showcase/hero-scene.mjs',visualReference:'https://www.raycast.com/',date:'2026-12-15',runtime:'Three.js WebGL; no external textures, scripts or brand assets',license:'Project implementation'},null,2)+'\n');
 console.log('Captured actual1600x900 lightfield fallback.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
