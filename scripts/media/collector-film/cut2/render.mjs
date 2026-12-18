import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join, dirname } from 'node:path';
import { SIGNATURE_MATERIALS } from '../../../../library/signature-materials.mjs';
const root = fileURLToPath(new URL('../../../../',import.meta.url));
const require = createRequire(process.env.COLLECTOR_MEDIA_MODULES || import.meta.url);
const { chromium } = require('playwright-core');
const three = dirname(require.resolve('three'));
const proof = process.argv.includes('--proof');
const directory = join(root, proof ? '.showcase-qa/cut2' : '.showcase-qa/作品集试样/橙色版');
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
  if(proof) {
    for(let i=0;i<48;i++){
      await writeFile(join(directory,String(i).padStart(2,'0')+'.jpg'), await frame(i/4));
    }
  } else {
    const cover=await page.evaluate(()=>window.frame(0,1,'png'));
    await writeFile(join(directory,'cover.png'),Buffer.from(cover,'base64'));
    const ff=spawn(process.env.COLLECTOR_FFMPEG||'ffmpeg',[
      '-loglevel','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-',
      '-i',fileURLToPath(new URL('../../../../.showcase-qa/cut2/score.wav',import.meta.url)),
      '-vf','scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
      '-c:v','libx264','-crf','16','-preset','medium','-movflags','+faststart',
      '-c:a','aac','-b:a','224k',join(directory,'Design-Collector.mp4')],{stdio:['pipe','inherit','inherit']});
    const finished=once(ff,'close');
    for(let i=0;i<720;i++) {
      if(!ff.stdin.write(await frame(i/60,.98))) await once(ff.stdin,'drain');
      if(!(i%60))console.log(i/60,'s');
    }
    ff.stdin.end();
    if((await finished)[0])throw Error('FFmpeg failed');
  }
} finally {await browser.close()}
