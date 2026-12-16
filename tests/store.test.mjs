import test from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY, safeURL, normalizeMaterial, validateCollection, emptyCollection, saveCollection, loadCollection, mergeCollection } from '../library/store.mjs';

const item = (extra = {}) => ({ id: 'user-test', name: 'Test effect', kind: 'code', html: '<button>Hi</button>', tags: ['css'], addedAt: 1, updatedAt: 1, ...extra });

test('code materials and reference materials have separate requirements', () => {
  assert.equal(normalizeMaterial(item()).kind, 'code');
  assert.throws(() => normalizeMaterial(item({ html: '' })), /HTML/);
  assert.throws(() => normalizeMaterial(item({ kind: 'reference' })), /网址/);
  assert.equal(normalizeMaterial(item({ kind: 'reference', sourceUrl: 'https://reactbits.dev/', html: 'ignored' })).html, '');
});
test('URLs reject execution protocols, credentials and private destinations', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,Hi', 'http://example.com', 'https://localhost/', 'https://127.1/', 'https://192.168.0.1/', 'https://user:pass@example.com', 'https://[::1]/']) assert.throws(() => safeURL(url));
  assert.equal(safeURL('https://reactbits.dev/components/stack'), 'https://reactbits.dev/components/stack');
});
test('local persistence roundtrips; failed writes do not mutate caller', () => {
  const map = new Map();
  const storage = { getItem: key => map.get(key), setItem: (key, value) => map.set(key, value) };
  const state = { version: 1, materials: [item()], favorites: ['user-test'] };
  saveCollection(storage, state);
  assert.equal(loadCollection(storage).materials[0].html, '<button>Hi</button>');
  assert.equal(map.has(STORAGE_KEY), true);
  assert.throws(() => saveCollection({ setItem() { throw Error('quota'); } }, state), /存储/);
  assert.equal(state.materials.length, 1);
});
test('malformed or duplicate import is rejected atomically', () => {
  assert.throws(() => validateCollection({ version: 4, materials: [], favorites: [] }));
  assert.throws(() => validateCollection({ version: 1, materials: [item(), item()], favorites: [] }), /重复/);
  assert.throws(() => normalizeMaterial(item({ thumbnail: 'data:image/svg+xml;base64,ab' })), /封面/);
  assert.throws(() => normalizeMaterial(item({ js: 'x'.repeat(180001) })), /180 KB/);
});
test('imports merge new IDs and newer versions only, preserving other local items', () => {
  const current = { version: 1, materials: [item()], favorites: ['old'] };
  const incoming = { version: 1, materials: [item({ updatedAt: 2, name: 'Updated' }), item({ id: 'user-other' })], favorites: ['new'] };
  const result = mergeCollection(current, incoming);
  assert.deepEqual([result.added, result.updated], [1, 1]);
  assert.equal(result.state.materials[0].name, 'Updated');
  assert.equal(current.materials[0].name, 'Test effect');
  assert.deepEqual(result.state.favorites, ['old', 'new']);
  assert.equal(mergeCollection(result.state, { ...incoming, materials: [item()] }).updated, 0);
});
test('unexpected data is normalized without interpreting user text as markup', () => {
  const material = normalizeMaterial(item({ name: '<img onerror=alert(1)>', tags: ['CSS', 'CSS', 1, null] }));
  assert.equal(material.name, '<img onerror=alert(1)>');
  assert.deepEqual(material.tags, ['CSS']);
  assert.deepEqual(emptyCollection(), { version: 1, materials: [], favorites: [] });
});
test('corrupt persisted data throws without writing over the original',()=>{
  let raw='{broken-json';
  const storage={getItem:()=>raw,setItem:(_key,value)=>{raw=value}};
  assert.throws(()=>loadCollection(storage),SyntaxError);
  assert.equal(raw,'{broken-json');
});
