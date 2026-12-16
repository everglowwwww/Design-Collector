import { build } from 'esbuild';
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
mkdirSync(`${root}vendor`, { recursive:true });
cpSync(`${root}node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2`, `${root}vendor/inter-latin-variable.woff2`);
cpSync(`${root}node_modules/@fontsource-variable/inter/LICENSE`, `${root}vendor/INTER-OFL.txt`);
cpSync(`${root}node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2`, `${root}vendor/manrope-latin-variable.woff2`);
cpSync(`${root}node_modules/@fontsource-variable/manrope/LICENSE`, `${root}vendor/MANROPE-OFL.txt`);
mkdirSync(`${root}vendor/runtime-licenses`, { recursive:true });
for (const name of ['react','react-dom','scheduler','motion','framer-motion','motion-dom','motion-utils','three','sucrase']) {
  const path = ['LICENSE','LICENSE.md','LICENSE.txt'].map(file=>`${root}node_modules/${name}/${file}`).find(existsSync);
  if(path)cpSync(path,`${root}vendor/runtime-licenses/${name.replaceAll('/','-')}.txt`);
}
await build({entryPoints:[`${root}assets/library-app.mjs`], outfile:`${root}assets/library-app.js`, bundle:true, minify:true, format:'esm', target:['es2022'], legalComments:'eof'});
await build({entryPoints:[`${root}assets/preview-runtime.mjs`], outfile:`${root}assets/preview-runtime.js`, bundle:true, minify:true, format:'iife', globalName:'CollectorRuntime', target:['es2022'], define:{'process.env.NODE_ENV':'"production"'}, legalComments:'eof'});
await build({entryPoints:[`${root}showcase/showcase.mjs`], outfile:`${root}showcase/showcase.js`, bundle:true, minify:true, format:'iife', target:['es2022'], legalComments:'eof'});
console.log('Library bundle and local font built.');
