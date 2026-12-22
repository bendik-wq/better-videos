// Bygger og legger ut alt: først lagrene med modellene, så selve Julekampen.  node legg-ut.mjs
import { execFileSync } from 'node:child_process'; import { readdirSync } from 'node:fs';
const kjor = (...a) => execFileSync(a[0], a.slice(1), { stdio: 'inherit' });
kjor('node', 'bygg.mjs');
for (const i of readdirSync('.gen/lager').sort()) kjor('npx', 'wrangler', 'deploy', '-c', `.gen/lager/${i}/wrangler.jsonc`);
kjor('npx', 'wrangler', 'deploy');
