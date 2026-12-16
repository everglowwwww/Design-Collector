import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { ProjectCollection, DRAFT_KEY } from '../library/project-store.mjs';
import { createCollectorServer } from '../scripts/dev_server.mjs';

const item=extra=>({id:'user-demo',kind:'code',name:'Test',html:'<button>Hi</button>',addedAt:1,updatedAt:1,...extra});
const initial={version:1,materials:[item()],favorites:[]};
const memory=()=>{const map=new Map();return {map,getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
const mock=body=>async()=>new Response(JSON.stringify(body),{headers:{'Content-Type':'application/json'}});

test('static deployment reads tracked JSON with no browser storage or editing API',async()=>{
  const repo=new ProjectCollection({fetcher:mock(initial),storage:memory(),baseURL:'https://example.com/Design-Collector/library/component-library.html'});
  assert.equal((await repo.load()).materials[0].name,'Test');assert.equal(repo.writable,false);
  assert.equal(repo.dataURL,'https://example.com/Design-Collector/data/collection.json');
});
test('static changes are explicitly drafts, preserve CSS and reload against the same project revision',async()=>{
  const storage=memory();
  const make=()=>new ProjectCollection({fetcher:mock(initial),storage,baseURL:'https://example.com/library/page.html'});
  const repo=make();await repo.load();
  await repo.save({...repo.state,materials:[item({name:'Draft'})]});
  assert.equal(repo.hasDraft,true);assert.ok(storage.getItem(repo.draftKey));
  assert.equal((await make().load()).materials[0].name,'Draft');
  assert.equal(initial.materials[0].name,'Test');
});
test('changed project safely merges drafts instead of replacing new published materials',async()=>{
  const storage=memory();const repo=new ProjectCollection({fetcher:mock(initial),storage,baseURL:'https://example.com/library/page.html'});await repo.load();
  await repo.save({...repo.state,materials:[item({name:'Draft',updatedAt:2})]});
  const next=new ProjectCollection({fetcher:mock({...initial,materials:[item(),item({id:'user-new'})]}),storage,baseURL:'https://example.com/library/page.html'});
  const loaded=await next.load();assert.equal(loaded.materials.length,2);assert.equal(next.conflict,true);
});
test('corrupt browser draft remains intact while project JSON remains visible',async()=>{
  const storage=memory();storage.setItem(`${DRAFT_KEY}:/`,'{bad');
  const repo=new ProjectCollection({fetcher:mock(initial),storage,baseURL:'https://example.com/library/page.html'});
  assert.equal((await repo.load()).materials.length,1);assert.equal(repo.storageError.raw,'{bad');
  await assert.rejects(repo.save(initial),/恢复/);assert.equal(storage.getItem(repo.draftKey),'{bad');
  assert.equal(repo.recoverDraft().materials.length,1);
});
test('local editor atomically writes project JSON, survives a fresh client, and rejects stale/cross-site writes',async t=>{
  const root=await mkdtemp(join(tmpdir(),'collector-project-'));await mkdir(join(root,'data'));
  const path=join(root,'data/collection.json');await writeFile(path,JSON.stringify(initial));
  const server=createCollectorServer({root});server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));await rm(root,{recursive:true,force:true})});
  const origin=`http://127.0.0.1:${server.address().port}`;
  const make=()=>new ProjectCollection({fetcher:fetch,storage:memory(),baseURL:origin+'/library/component-library.html'});
  const repo=make();await repo.load();assert.equal(repo.writable,true);
  const stale=make();await stale.load();
  await repo.save({...repo.state,materials:[item({name:'In repository'})]});
  assert.equal(JSON.parse(await readFile(path,'utf8')).materials[0].name,'In repository');
  assert.equal((await make().load()).materials[0].name,'In repository');
  await assert.rejects(stale.save(initial),/其他页面/);
  const before=await readFile(path,'utf8');
  assert.equal((await fetch(origin+'/api/collection',{method:'PUT',headers:{'Content-Type':'application/json','X-Collector-Write':'1',Origin:'https://evil.example'},body:JSON.stringify(initial)})).status,403);
  assert.equal((await fetch(origin+'/api/collection',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(initial)})).status,403);
  assert.equal((await fetch(origin+'/api/collection',{method:'PUT',headers:{'Content-Type':'application/json','X-Collector-Write':'1','If-Match':repo.revision},body:'{bad'})).status,400);
  assert.equal(await readFile(path,'utf8'),before);
  assert.equal((await fetch(origin+'/.git/config')).status,404);
});
test('broken project JSON is not treated as an empty writable collection',async()=>{
  const repo=new ProjectCollection({fetcher:mock({version:999}),storage:memory(),baseURL:'https://example.com/library/page.html'});
  await assert.rejects(repo.load(),/资料文件/);
});

test('fetch runs without an accidental repository receiver (browser Illegal invocation regression)',async()=>{
  const fetcher=function(){assert.equal(this,undefined);return Promise.resolve(new Response(JSON.stringify(initial)))};
  const repo=new ProjectCollection({fetcher,storage:memory(),baseURL:'https://example.com/library/page.html'});
  assert.equal((await repo.load()).materials.length,1);
});
test('drafts are isolated by project path and discarded drafts stay gone on reload',async()=>{
  const storage=memory();
  const repo=new ProjectCollection({fetcher:mock(initial),storage,baseURL:'https://example.com/a/library/page.html'});await repo.load();
  await repo.save({...repo.state,materials:[item({name:'Draft'})]});
  const other=new ProjectCollection({fetcher:mock(initial),storage,baseURL:'https://example.com/b/library/page.html'});
  assert.equal((await other.load()).materials[0].name,'Test');
  repo.recoverDraft();assert.equal(storage.getItem(repo.draftKey),null);
  const again=new ProjectCollection({fetcher:mock(initial),storage,baseURL:'https://example.com/a/library/page.html'});
  assert.equal((await again.load()).materials[0].name,'Test');assert.equal(again.hasDraft,false);
});

test('same-instance reload clears stale draft, conflict and corrupt-storage flags',async()=>{
  const storage=memory();
  let published=initial;
  const repo=new ProjectCollection({fetcher:async()=>new Response(JSON.stringify(published)),storage,baseURL:'https://example.com/library/page.html'});
  await repo.load();await repo.save({...repo.state,materials:[item({name:'Draft',updatedAt:2})]});
  published={...initial,materials:[item(),item({id:'user-new'})]};
  await repo.load();assert.equal(repo.hasDraft,true);assert.equal(repo.conflict,true);
  storage.removeItem(repo.draftKey);
  await repo.load();assert.equal(repo.hasDraft,false);assert.equal(repo.conflict,false);
  assert.equal(repo.state.materials[0].name,'Test');
  storage.setItem(repo.draftKey,'{bad');await repo.load();assert.ok(repo.storageError);
  storage.removeItem(repo.draftKey);await repo.load();assert.equal(repo.storageError,null);
  assert.equal(repo.hasDraft,false);
});
