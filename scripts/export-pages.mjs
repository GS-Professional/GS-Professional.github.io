import { cpSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const source = resolve('out');
const target = resolve('docs');
if (!existsSync(resolve(source, 'index.html'))) throw new Error('Run npm run build first.');
rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
writeFileSync(resolve(target, '.nojekyll'), '');
console.log('Static GitHub Pages export available in docs/.');
