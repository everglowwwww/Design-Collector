import { build } from 'esbuild';
await build({entryPoints:['showcase/previews/hero-options.mjs'],outfile:'showcase/previews/hero-options.js',bundle:true,format:'iife',target:'es2022',legalComments:'inline'});
console.log('Hero options built (local preview only).');
