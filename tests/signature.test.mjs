import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { parse } from 'acorn';
import { runInNewContext } from 'node:vm';
import { SIGNATURE_MATERIALS } from '../library/signature-materials.mjs';
import { BUILTINS, LEGACY_MATERIALS } from '../library/materials.mjs';
import { compileReact } from '../library/react-compiler.mjs';
import { previewDocument, materialCode } from '../library/preview.mjs';
import { ENTRY_SESSION_KEY, playArchiveEntry } from '../library/entry.mjs';

test('twelve distinct original studies lead curated browsing without replacing existing materials', () => {
  assert.equal(SIGNATURE_MATERIALS.length,12);
  assert.equal(BUILTINS.length,74);
  assert.equal(LEGACY_MATERIALS.length,12);
  assert.deepEqual(BUILTINS.slice(0,12),SIGNATURE_MATERIALS);
  assert.equal(new Set(BUILTINS.map(m=>m.id)).size,BUILTINS.length);
  for(const material of SIGNATURE_MATERIALS){
    assert.match(material.license,/original implementation/);
    assert.ok(material.desc);assert.ok(material.tags.length);
    const html=previewDocument(material,{runtimeURL:'https://collector.example/assets/preview-runtime.js'});
    const {document}=parseHTML(html);
    for(const script of document.querySelectorAll('script'))parse(script.textContent,{ecmaVersion:'latest'});
    if(material.kind==='react'){
      const compiled=compileReact(material);assert.ok(compiled.component);assert.ok(compiled.usage);
      assert.match(material.component,/renderer\.dispose\(\)/);
      assert.match(material.component,/cancelAnimationFrame/);
    }else{
      assert.ok(materialCode(material).includes(material.js));
      assert.ok(materialCode(material).includes(material.css));
    }
    assert.match((material.component||material.js)+material.css,/prefers-reduced-motion/);
  }
});

test('photographic studies expose explicit asset state and never request user permissions',()=>{
  for(const id of ['ripple-image','ascii-landscape','halftone-print','pixel-dispersal','drift-atlas']){
    const material=SIGNATURE_MATERIALS.find(m=>m.id===id);
    assert.match(material.js,/canvas\.dataset\.assets = 'ready'/);
    assert.match(material.js,/canvas\.dataset\.assets = 'error'/);
    assert.match(material.js,/crossOrigin = 'anonymous'/);
    assert.match(material.js,/images\.unsplash\.com/);
    assert.equal(/getUserMedia|geolocation|fetch\(/.test(material.js),false);
  }
});

test('ripple survives zero-size frames and overscans displaced edges',()=>{
  const material=SIGNATURE_MATERIALS.find(m=>m.id==='ripple-image');
  const events=new Map(),copies=[];
  const context={setTransform(){},fillRect(){},fillText(){},drawImage(...args){
    if(args[0].getContext){
      assert.ok(args[0].width>0&&args[0].height>0);
      copies.push(args);
    }
  }};
  const canvas={dataset:{},getContext:()=>context};
  const scope={innerWidth:0,innerHeight:0,devicePixelRatio:2,
    document:{hidden:false,querySelector:()=>canvas,createElement:()=>({width:0,height:0,getContext:()=>context}),documentElement:{addEventListener(){}},addEventListener(){}},
    Image:class {complete=true;naturalWidth=1000;naturalHeight=700;},
    matchMedia:()=>({matches:true}),addEventListener:(key,fn)=>events.set(key,fn),
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},performance:{now:()=>0}
  };
  runInNewContext(material.js,scope);assert.equal(copies.length,0);
  scope.innerWidth=373;scope.innerHeight=240;events.get('resize')();
  assert.equal(copies.length,130);
  canvas.onclick();events.get('resize')();
  for(const args of copies){assert.ok(args[6]<=0);assert.ok(args[6]+args[8]>=240);}
  scope.innerWidth=0;scope.innerHeight=0;events.get('resize')();
  assert.ok(canvas.width>0&&canvas.height>0);
});

test('the brand and favicon share the selected four-fragment folio geometry and entry is replayable',()=>{
  const {document}=parseHTML(readFileSync(new URL('../library/component-library.html',import.meta.url),'utf8'));
  const {document:icon}=parseHTML(readFileSync(new URL('../assets/collector-mark.svg',import.meta.url),'utf8'));
  const mark=document.querySelector('.brand-mark');
  assert.ok(mark);assert.equal(document.querySelector('.brand [data-icon]'),null);
  assert.equal(mark.querySelectorAll('.mark-leaf').length,4);
  assert.equal(mark.getAttribute('viewBox'),icon.querySelector('svg').getAttribute('viewBox'));
  assert.deepEqual([...mark.querySelectorAll('path')].map(p=>p.getAttribute('d')),[...icon.querySelectorAll('path')].map(p=>p.getAttribute('d')));
  assert.equal(document.querySelector('link[rel="icon"]').getAttribute('href'),'../assets/collector-mark.svg');
  assert.equal(document.querySelector('#replay-entry').getAttribute('aria-label'),'重播入场');
});

test('entry runs once per session, supports replay, cleans up on resize and honors reduced motion',()=>{
  const {document,window}=parseHTML('<html><body><aside class="sidebar"></aside><a class="brand"><svg class="brand-mark"><g class="mark-flow"><path class="mark-leaf"/><path class="mark-leaf"/><path class="mark-leaf"/><path class="mark-leaf"/></g></svg></a></body></html>');
  const names=['document','matchMedia','sessionStorage','innerWidth','innerHeight','addEventListener','removeEventListener'];
  const previous=new Map(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
  const listeners=new Map(),storage=new Map();let reduced=false,animations=0;
  const oldAnimate=window.Element.prototype.animate;
  window.Element.prototype.animate=function(){animations++;return {finished:new Promise(()=>{}),cancel(){}};};
  document.querySelector('.brand-mark').getBoundingClientRect=()=>({left:24,top:16,width:24,height:24});
  document.querySelector('.sidebar').getBoundingClientRect=()=>({right:236});
  Object.assign(globalThis,{document,matchMedia:()=>({matches:reduced}),sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},innerWidth:1280,innerHeight:720,addEventListener:(event,fn)=>listeners.set(event,fn),removeEventListener:(event,fn)=>{if(listeners.get(event)===fn)listeners.delete(event);}});
  try{
    assert.equal(playArchiveEntry(),true);assert.equal(animations,6);
    assert.equal(storage.get(ENTRY_SESSION_KEY),'1');assert.ok(document.querySelector('.brand-arrival'));
    listeners.get('resize')();assert.equal(document.querySelector('.brand-arrival'),null);assert.equal(document.querySelector('.brand-veil'),null);assert.equal(document.body.classList.contains('folio-enter'),false);
    assert.equal(playArchiveEntry(),false);assert.equal(animations,6);
    assert.equal(playArchiveEntry({force:true}),true);assert.equal(animations,12);
    reduced=true;assert.equal(playArchiveEntry({force:true}),false);
    assert.equal(document.querySelector('.brand-arrival'),null);assert.equal(animations,12);
  }finally{
    reduced=true;playArchiveEntry({force:true});
    window.Element.prototype.animate=oldAnimate;
    for(const [name,descriptor] of previous){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}
  }
});
