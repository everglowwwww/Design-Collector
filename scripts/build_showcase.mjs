import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const name of ['index.html', '.nojekyll', 'library', 'demos', 'engine', 'assets', 'vendor']) {
  cpSync(join(root, name), join(output, name), { recursive: true });
}
console.log('Static showcase built in dist/');
