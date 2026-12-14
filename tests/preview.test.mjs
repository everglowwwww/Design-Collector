import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { parse } from 'acorn';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { BUILTINS, LAB_MATERIALS, LEGACY_MATERIALS } from '../library/materials.mjs';
import { COLLECTED_EXAMPLES, matchingStudy, MATERIAL_ALIASES } from '../library/collected-examples.mjs';
import { normalizeMaterial, validateCollection } from '../library/store.mjs';
import { previewDocument, materialCode, escape } from '../library/preview.mjs';

test('catalog preserves original twelve and adds ten independent runnable examples', () => {
  assert.equal(LEGACY_MATERIALS.length,12);
  assert.equal(LAB_MATERIALS.length,10);
  assert.equal(new Set(BUILTINS.map(m=>m.id)).size,BUILTINS.length);
  assert.equal(BUILTINS.filter(m=>m.kind==='reference').length,0);
  for(const m of LAB_MATERIALS){assert.ok(m.html);assert.ok(m.css);parse(m.js,{ecmaVersion:'latest'});}
});
test('collected studies are editable runnable code with provenance, not built-in link placeholders',()=>{
  for(const study of COLLECTED_EXAMPLES){
    const material=normalizeMaterial(study);
    assert.equal(material.kind,'code');assert.match(material.id,/^user-/);
    assert.match(material.license,/independently/);assert.match(material.desc,/不是上游原组件/);
    assert.equal(BUILTINS.some(m=>m.id===material.id),false);
    const {document}=parseHTML(previewDocument(material));
    for(const s of document.querySelectorAll('script'))parse(s.textContent,{ecmaVersion:'latest'});
    assert.equal(matchingStudy(material.sourceUrl+'/?source=collection')?.id,material.id);
  }
  assert.equal(matchingStudy('https://reactbits.dev.evil.example/backgrounds/threads'),undefined);
  assert.equal(matchingStudy('http://reactbits.dev/backgrounds/threads'),undefined);
  assert.equal(matchingStudy('https://user@reactbits.dev/backgrounds/threads'),undefined);
  assert.equal(matchingStudy('https://reactbits.dev:444/backgrounds/threads'),undefined);
  assert.equal(matchingStudy('invalid'),undefined);
});
test('old material deep links and favorites map to the same collected item without duplicating favorites',()=>{
  const collection=validateCollection({version:1,materials:[COLLECTED_EXAMPLES[2]],favorites:['ref-threads','user-threads']});
  assert.deepEqual(collection.favorites,['user-threads']);
  assert.equal(MATERIAL_ALIASES['ref-threads'],collection.materials[0].id);
});
test('collection navigation is based on ownership, with no separate link-reference destination',()=>{
  const {document}=parseHTML(readFileSync(new URL('../library/component-library.html',import.meta.url),'utf8'));
  assert.deepEqual([...document.querySelectorAll('[data-collection]')].map(x=>x.getAttribute('data-collection')),['all','favorites','mine']);
  assert.equal(document.querySelector('#ref-count'),null);
  assert.ok(document.querySelector('#load-study'));
});
test('all running examples have parseable sandbox documents and restrictive CSP', () => {
  for(const m of BUILTINS.filter(m=>m.kind!=='reference')) {
    const { document }=parseHTML(previewDocument(m,{runtimeURL:'https://collector.example/assets/preview-runtime.js'}));
    assert.match(document.querySelector('meta').getAttribute('content'),/connect-src 'none'/);
    assert.match(document.querySelector('meta').getAttribute('content'),/frame-src 'none'/);
    for(const s of document.querySelectorAll('script'))parse(s.textContent,{ecmaVersion:'latest'});
  }
});
test('script terminators cannot escape into additional script tags',()=>{
  const html=previewDocument({kind:'code',html:'<p>hello</p>',css:'',js:'const example="</script><script>alert(1)</script>";'});
  const {document}=parseHTML(html);
  // One readiness/error bridge and one user-code launcher; the payload adds neither.
  assert.equal(document.querySelectorAll('script').length,2);
  assert.equal([...document.querySelectorAll('script')].some(s=>s.textContent==='alert(1)'),false);
  assert.equal(escape('<img src="x">'),'&lt;img src=&quot;x&quot;&gt;');
});
test('standalone exported lab code contains its implementation, not a placeholder',()=>{
  for(const m of LAB_MATERIALS){const output=materialCode(m);assert.ok(output.includes(m.html));assert.ok(output.includes(m.css));assert.match(output,/<!doctype html>/);}
});
test('host sandbox never grants same-origin or untrusted eval',()=>{
 const code=readFileSync(new URL('../library/preview.mjs',import.meta.url),'utf8');
 assert.match(code,/setAttribute\('sandbox', 'allow-scripts'\)/);
 assert.equal(code.includes('allow-same-origin'),false);
 assert.equal(/\beval\(/.test(code),false);
});
test('legacy previews wait for a nonzero layout before measuring their canvas',()=>{
 const html=previewDocument(LEGACY_MATERIALS[0]);
 assert.match(html,/if\(!root.clientWidth\|\|!root.clientHeight\)/);
 assert.match(html,/requestAnimationFrame\(startPreview\)/);
});
test('independent code also waits for its iframe layout before executing',()=>{
 const html=previewDocument(LAB_MATERIALS[0]);
 assert.match(html,/if\(!document.body.clientWidth\|\|!document.body.clientHeight\)/);
 assert.match(html,/script.textContent=/);
});
test('Python injection entry still resolves the external registry and safely quotes strings',()=>{
 const result=execFileSync('python3',['-c',`import importlib.util, json
s=importlib.util.spec_from_file_location('inject','archive/agent-skill/scripts/inject_component.py')
m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
assert m.registry_path('library/component-library.html').endswith('/library/legacy-components.js')
c={'id':'test-q','name':"It's a test",'desc':'Line\\nTwo','source':'test','tags':['css'],'preview_code':'container.textContent="Hi";','code':'const x = \u0060hello\u0060; const y="\u0024{x}";'}
js=m.format_component_js(c)
assert m.check_duplicate(js,'test-q')
print(json.dumps(js))`],{cwd:new URL('../',import.meta.url),encoding:'utf8'});
 const formatted=JSON.parse(result);parse(`const COMPONENTS=[${formatted}];`,{ecmaVersion:'latest'});
});
