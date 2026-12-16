import{createRequire}from'node:module';import{mkdir,readFile,writeFile}from'node:fs/promises';import{createHash}from'node:crypto';
import{BUILTINS}from'../../library/materials.mjs';import{previewDocument}from'../../library/preview.mjs';import{startCollectorServer}from'../dev_server.mjs';import{featuredStudies}from'../../showcase/featured.mjs';
const{chromium}=createRequire(process.env.COLLECTOR_MEDIA_MODULES||import.meta.url)('playwright');
const out=new URL('../../showcase/media/featured/',import.meta.url);await mkdir(out,{recursive:true});
const data=await readFile(new URL('../../data/collection.json',import.meta.url));const{server,url}=await startCollectorServer({port:0});const b=await chromium.launch({channel:'chrome',headless:true});
try{const p=await b.newPage({viewport:{width:720,height:480},deviceScaleFactor:1});await p.goto(url+'api/status');const origins=[];
for(const entry of featuredStudies){const material=BUILTINS.find(m=>m.id===entry.id);if(!material)throw Error(entry.id);
await p.setContent('<!doctype html><style>html,body{width:100%;height:100%;margin:0;background:#08090b}iframe{display:block;width:100%;height:100%;border:0}</style><iframe sandbox="allow-scripts"></iframe>');
await p.locator('iframe').evaluate((f,doc)=>f.srcdoc=doc,previewDocument(material,{runtimeURL:url+'assets/preview-runtime.js'}));const frame=await(await p.locator('iframe').elementHandle()).contentFrame();
await frame.waitForFunction(()=>document.body.children.length>0);await p.waitForTimeout(600);await p.screenshot({path:new URL(entry.id+'.jpg',out).pathname,type:'jpeg',quality:92});origins.push({file:entry.id+'.jpg',id:entry.id,source:'Actual running Design Collector material registry',license:material.license});}
const after=await readFile(new URL('../../data/collection.json',import.meta.url));if(!data.equals(after))throw Error('Collection changed');await writeFile(new URL('origins.json',out),JSON.stringify({collectionSHA256:createHash('sha256').update(data).digest('hex'),items:origins},null,2));console.log('Captured9real featured materials; collection unchanged.');}finally{await b.close();await new Promise(r=>server.close(r));}
