import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join, dirname } from 'node:path';
import { SIGNATURE_MATERIALS } from '../../../library/signature-materials.mjs';
const root = fileURLToPath(new URL('../../../',import.meta.url));
const require = createRequire(process.env.COLLECTOR_MEDIA_MODULES || import.meta.url);
const { chromium } = require('playwright-core');
const three = dirname(require.resolve('three'));
const proof = process.argv.includes('--proof');
const directory = join(root, proof ? '.showcase-qa/collector-film' : '.showcase-qa/作品集试样');
await mkdir(directory,{recursive:true});
const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage();
  page.on('pageerror',e=>console.error(e));
  // Load local project assets and Three.js into an isolated, offline page.
  await page.route('**/*',async route=>{
    const path = new URL(route.request().url()).pathname;
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'});
    if(/^\/three\.(core|module)\.js$/.test(path))return route.fulfill({path:join(three,path)});
    if(/^\/(showcase\/media\/studies\/[a-z-]+\.jpg|assets\/collector-mark\.svg)$/.test(path))return route.fulfill({path:join(root,path)});
    return route.abort();
  });
  await page.goto('http://collector.test/');
  const src=SIGNATURE_MATERIALS.find(m=>m.id==='chrome-knot').component;
  const studio=src.slice(src.indexOf('const host='),src.indexOf('const reduced='))
    .replace('host=ref.current','host=document.createElement("div")')
    .replace('antialias:true','alpha:true,antialias:true')
    .replace('setClearColor(0x111315)','setClearColor(0x111315,0)');
  const scene=await readFile(new URL('./scene.js',import.meta.url),'utf8');
  await page.evaluate(`(async()=>{const THREE=await import('/three.module.js');${studio}\n${scene}\n})()`);
  const frame = async (time,quality=.97)=>Buffer.from(await page.evaluate(([t,q])=>window.frame(t,q),[time,quality]),'base64');
  const stills = [[0,'01-cover'],[3.41,'02-library'],[5.72,'03-preview'],[7.95,'04-package'],[10,'05-remix']];
  if(proof)for(const t of [1.45,2,4.25,6.9,8.65,11.6])stills.push([t,'time-'+t]);
  for (const [time,id] of stills)await writeFile(join(directory,id+'.jpg'), await frame(time));
  if(!proof) {
    const ff=spawn(process.env.COLLECTOR_FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','16','-preset','medium','-movflags','+faststart',join(directory,'collector-12s.mp4')],{stdio:['pipe','inherit','inherit']});
    const finished=once(ff,'close');
    for(let i=0;i<360;i++) {
      if(!ff.stdin.write(await frame(i/30))) await once(ff.stdin,'drain');
      if(!(i%30))console.log(i/30,'s');
    }
    ff.stdin.end();
    if((await finished)[0])throw Error('FFmpeg failed');
  }
} finally {await browser.close()}
