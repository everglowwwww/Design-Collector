import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'acorn';
import { parseHTML } from 'linkedom';
import { compileReact, reactCodeParts } from '../library/react-compiler.mjs';
import { normalizeMaterial, validateCollection } from '../library/store.mjs';
import { previewDocument, materialCode } from '../library/preview.mjs';

const material = extra => ({ id:'user-react', kind:'react', name:'Test',
  component:"import { useState } from 'react'; import './Counter.css'; export default function Counter({start=0}:{start?:number}){const [n,setN]=useState(start);return <button onClick={()=>setN(n+1)}>Count {n}</button>}",
  usage:"import Counter from './Counter'; const start = 2; <Counter start={start} />", css:'button{color:red}', ...extra });

test('React Bits style TSX component, CSS import and expression Usage compile together',()=>{
  const result=compileReact(material());
  assert.equal(result.localName,'./Counter');
  assert.match(result.usage,/exports.default = function CollectorUsage/);
  assert.match(result.component,/__CollectorReact.createElement/);
  parse(result.component,{ecmaVersion:'latest'});parse(result.usage,{ecmaVersion:'latest'});
});
test('exported App Usage and React fragments are supported without default React import',()=>{
  const result=compileReact(material({usage:"import Counter from './Counter'; export default function App(){return <><Counter /></>}"}));
  assert.doesNotMatch(result.usage,/function CollectorUsage/);
  assert.match(result.usage,/__CollectorReact.Fragment/);
});
test('unsupported dependencies and multiple local files fail clearly instead of silently displaying references',()=>{
  assert.throws(()=>compileReact(material({component:"import X from 'unknown-package'; export default X"})),/unknown-package/);
  assert.throws(()=>compileReact(material({usage:"import A from './A';import B from './B';<A><B/></A>"})),/一个本地组件/);
  assert.throws(()=>compileReact(material({component:'export default function(){ return <broken }'})),/Component.tsx/);
  assert.throws(()=>compileReact(material({component:"export default () => import('react')"})),/动态 import/);
});
test('React source, Usage, styles and dependencies survive collection JSON roundtrip',()=>{
  const original=normalizeMaterial(material({dependencies:'npm install motion'}));
  const copy=validateCollection(JSON.parse(JSON.stringify({version:1,materials:[original],favorites:[]}))).materials[0];
  for(const key of ['component','usage','css','dependencies'])assert.equal(copy[key],original[key]);
  assert.throws(()=>normalizeMaterial(material({component:''})),/组件源码/);
  assert.throws(()=>normalizeMaterial(material({usage:''})),/Usage/);
  assert.equal(reactCodeParts(copy).length,4);assert.match(materialCode(copy),/## Component/);
});
test('React compiled document remains opaque, has no eval, and only permits the packaged runtime',()=>{
  const html=previewDocument(material({component:"export default function Demo(){return <p>{'</script><script>bad()</script>'}</p>}"}),{runtimeURL:'http://127.0.0.1:8098/assets/preview-runtime.js'});
  const {document}=parseHTML(html);
  assert.equal(document.querySelectorAll('script').length,2);
  const policy=document.querySelector('meta').getAttribute('content');
  assert.match(policy,/connect-src 'none'/);assert.doesNotMatch(policy,/unsafe-eval/);
  assert.match(policy,/http:\/\/127.0.0.1:8098\/assets\/preview-runtime.js/);
  for(const script of document.querySelectorAll('script'))if(!script.src)parse(script.textContent,{ecmaVersion:'latest'});
});
test('project JSON validates and its React materials compile without restricting user additions or deletions',()=>{
  const collection=validateCollection(JSON.parse(readFileSync(new URL('../data/collection.json',import.meta.url),'utf8')));
  for(const m of collection.materials)if(m.kind==='react')compileReact(m);
});
