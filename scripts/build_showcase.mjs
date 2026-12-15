import { cpSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import './build_assets.mjs';
import { validateCollection } from '../library/store.mjs';
import { compileReact } from '../library/react-compiler.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'dist');
const collection = validateCollection(JSON.parse(readFileSync(join(root, 'data/collection.json'), 'utf8')));
for (const material of collection.materials) if (material.kind === 'react') compileReact(material);
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const name of ['index.html', '.nojekyll', 'library', 'demos', 'engine', 'assets', 'vendor', 'data', 'showcase']) {
  cpSync(join(root, name), join(output, name), { recursive: true, filter:path=>!path.includes('.tmp-') && !path.includes(join('showcase', 'previews')) });
}
console.log('Static showcase built in dist/');
