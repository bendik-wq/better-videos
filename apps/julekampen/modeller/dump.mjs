// Skriver grunnformer, terreng og plasseringer til .gen/, som lag.py leser.
import { build } from 'esbuild'; import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('.gen', { recursive: true });
await build({ stdin: { contents: "export * from './modeller/figurkilde.js'; export * from './scene/plassering.js';", resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', outfile: '.gen/dump.mjs' });
const { F, armGeo, hoyde, hytter, steder, LOYPE, BAL } = await import('../.gen/dump.mjs');
const ut = l => l.map(g => ({ ...g.userData, p: Array.from(g.attributes.position.array, x => +x.toFixed(4)) }));
const fig = F.map((f, i) => ({ k: ut(f.k()), h: ut(f.h()), a: ut(armGeo(f)), ...(i ? {} : { m: ut(armGeo(f, true)) }) }));
const NX = 230, NZ = 150, h = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) h.push(+hoyde(-175 + i * 2, -140 + j * 2).toFixed(3));
writeFileSync('.gen/kilde.json', JSON.stringify({ fig, NX, NZ, h, hytter: hytter.map(([x, z, r]) => [x, hoyde(x, z) - .1, z, r]), steder: steder.map(([x, z, s, r]) => [x, hoyde(x, z) - .1, z, s, r]), LOYPE, bal: [BAL[0], BAL[1]] }));
