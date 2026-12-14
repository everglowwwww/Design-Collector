import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { parse } from 'acorn';
import { readFileSync } from 'node:fs';
import { EXTENDED_MATERIALS } from '../library/extended-materials.mjs';
import { BUILTINS } from '../library/materials.mjs';
import { compileReact } from '../library/react-compiler.mjs';
import { materialCode, previewDocument } from '../library/preview.mjs';

test('forty distinct executable additions yield seventy-four builtins without changing JSON ownership', () => {
  const custom = JSON.parse(readFileSync(new URL('../data/collection.json', import.meta.url))).materials;
  assert.equal(EXTENDED_MATERIALS.length, 40);
  assert.equal(BUILTINS.length, 74);
  assert.ok(custom.every(m => !BUILTINS.some(b => b.id === m.id)));
  assert.equal(new Set(BUILTINS.map(m => m.id)).size, BUILTINS.length);
  assert.equal(new Set(EXTENDED_MATERIALS.map(m => m.component || m.js + m.html + m.css)).size, 40);
  assert.deepEqual(new Set(EXTENDED_MATERIALS.map(m => m.category)), new Set(['backgrounds','animations','text','components']));
  assert.equal(EXTENDED_MATERIALS.filter(m => m.kind === 'react').length, 8);
  assert.equal(EXTENDED_MATERIALS.filter(m => m.tags.includes('canvas')).length, 12);
});

test('all added code parses, exports self-contained source and honors reduced motion', () => {
  for (const m of EXTENDED_MATERIALS) {
    assert.match(m.license, /original implementation/, m.id);
    assert.ok(m.desc && m.tags.length, m.id);
    const {document} = parseHTML(previewDocument(m, {runtimeURL:'https://collector.example/assets/preview-runtime.js'}));
    for (const s of document.querySelectorAll('script')) parse(s.textContent, {ecmaVersion:'latest'});
    if (m.kind === 'react') {
      assert.ok(compileReact(m).component, m.id);
      assert.match(m.component, /renderer\.dispose\(\)/);
      assert.match(m.component, /forceContextLoss/);
    } else {
      parse(m.js, {ecmaVersion:'latest'});
      assert.ok(materialCode(m).includes(m.html), m.id);
      assert.ok(materialCode(m).includes(m.js), m.id);
    }
    assert.match((m.component || m.js) + m.css, /prefers-reduced-motion/, m.id);
    assert.doesNotMatch(m.component || m.js, /PHOTO\d|getUserMedia|geolocation|fetch\(/, m.id);
  }
});

test('added interactive examples retain native controls and accessible names', () => {
  for (const m of EXTENDED_MATERIALS.filter(m => m.kind !== 'react')) {
    const {document} = parseHTML(m.html);
    for (const input of document.querySelectorAll('input')) {
      assert.ok(input.getAttribute('aria-label') || input.closest('label'), m.id);
    }
    for (const button of document.querySelectorAll('button')) {
      assert.ok(button.textContent.trim() || button.getAttribute('aria-label'), m.id);
    }
  }
});
