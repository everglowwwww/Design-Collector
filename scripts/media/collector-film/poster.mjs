// Reuse the study's camera, lighting, material, and two geometries, offline.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { SIGNATURE_MATERIALS } from '../../../library/signature-materials.mjs';
const require=createRequire(process.env.COLLECTOR_MEDIA_MODULES||import.meta.url);
const { build }=require('esbuild');
const source=SIGNATURE_MATERIALS.find(m=>m.id==='chrome-knot').component;
const studio=source.slice(source.indexOf('const host='),source.indexOf('const reduced='))
  .replace('host=ref.current','host=stage')
  .replace('antialias:true','alpha:true,antialias:true')
  .replace('setClearColor(0x111315)','setClearColor(0x111315,0)');
const template=await readFile(new URL('poster.html',import.meta.url),'utf8');
const dir=dirname(require.resolve('three'));
const license=await readFile(join(dir,'../LICENSE'),'utf8');
const script=template.split('<script>')[1].split('</script>')[0];
const bundle=await build({
  stdin:{contents:"import * as THREE from './three.module.js';\n"+script.replace('/* studio */',()=>studio),resolveDir:dir},
  bundle:true,minify:true,write:false,format:'iife',legalComments:'inline'
});
const result=template.replace(script,()=>'/*\n'+license+'\n*/\n'+bundle.outputFiles[0].text);
const target = new URL('../../../.showcase-qa/作品集试样/', import.meta.url);
await mkdir(target, { recursive: true });
await writeFile(new URL('Forma.html', target), result);
