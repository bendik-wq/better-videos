// Bygger og legger ut alt: først lagrene med modeller og lyd (fire om gangen), så selve Julekampen.  node legg-ut.mjs
import { execFile, execFileSync } from 'node:child_process'; import { readdirSync } from 'node:fs';
const kjor = (...a) => execFileSync(a[0], a.slice(1), { stdio: 'inherit' });
kjor('node', 'bygg.mjs');
const ko = readdirSync('.gen/lager').sort((a, b) => a - b), legg = i => new Promise((ok, feil) => execFile('npx', ['wrangler', 'deploy', '-c', `.gen/lager/${i}/wrangler.jsonc`], (e, ut, inn) => e ? feil(Error(`lager ${i}: ${ut}${inn}`)) : (console.log(`lager ${i} er ute`), ok())));
await Promise.all([1, 2, 3, 4].map(async () => { while (ko.length) await legg(ko.shift()); }));
kjor('npx', 'wrangler', 'deploy');
