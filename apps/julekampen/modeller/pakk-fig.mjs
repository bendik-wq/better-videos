// Pakker figurene fra modeller/figurer.py til små filer i modeller/ut/: fig<nr>.glb er lette utgaver til mobil og vanlige skjermer, xfig<nr>.glb er fulle utgaver til 4K.
//   node modeller/pakk-fig.mjs [0,1,2 …] [ut-mappe]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import { mkdirSync, statSync, existsSync } from 'node:fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; const [, , hvem, ut = 'modeller/ut'] = process.argv; mkdirSync(ut, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
let sum = 0;
for (const skarp of [false, true]) for (const i of hvem && hvem !== 'alle' ? hvem.split(',') : Array(13).keys()) {
  const inn = `.gen/fig-${skarp ? 'x' : ''}${i}.glb`, fil = `${ut}/${skarp ? 'xfig' : 'fig'}${i}.glb`; if (!existsSync(inn)) { console.log('mangler', inn); continue; }
  const d = await io.read(inn); d.setLogger({ debug() {}, info() {}, warn: console.warn, error: console.error }); await d.transform(dedup(), weld(), prune({ keepAttributes: true, keepExtras: true }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: skarp ? 13 : 12, quantizeNormal: 8, quantizeColor: skarp ? 11 : 10, quantizeWeight: 8 }));
  await io.write(fil, d); const kb = statSync(fil).size / 1024, rad = d.getRoot().listNodes().filter(n => n.getMesh()).map(n => { const p = n.getMesh().listPrimitives()[0]; return `${n.getName()} ${p.getIndices().getCount() / 3}/${p.getAttribute('POSITION').getCount()}`; }); sum += kb; console.log(fil.split('/').pop().padEnd(11), `${kb.toFixed(0)} kB`.padStart(7), rad.join(', '));
}
console.log(`I alt ${(sum / 1024).toFixed(2)} MB`);
