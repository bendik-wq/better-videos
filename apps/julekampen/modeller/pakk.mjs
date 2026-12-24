// Pakker modellene fra Blender til små filer i modeller/ut/, som bygg.mjs legger inn i Workeren. Figurene pakkes av pakk-fig.mjs.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt, mergeDocuments, unpartition } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import { mkdirSync, statSync, readdirSync } from 'node:fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; mkdirSync('modeller/ut', { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
// Landsbyen lages i grupper av lag.py (.gen/landsby-*.glb) og slås sammen til én fil. node modeller/pakk.mjs landsby pakker bare den.
const grupper = readdirSync('.gen').filter(f => /^landsby-\w+\.glb$/.test(f)).sort(); if (!grupper.length) console.log('landsby: ingen .gen/landsby-*.glb, så landsby.glb står urørt (python modeller/lag.py landsby lager dem)');
else {
  const [forste, ...resten] = grupper, d = await io.read('.gen/' + forste); for (const f of resten) mergeDocuments(d, await io.read('.gen/' + f));
  const [sc, ...andre] = d.getRoot().listScenes(); for (const a of andre) { a.listChildren().forEach(n => sc.addChild(n)); a.dispose(); } d.getRoot().setDefaultScene(sc);
  await d.transform(unpartition(), dedup(), weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 13, quantizeNormal: 8, quantizeColor: 10 }));
  await io.write('modeller/ut/landsby.glb', d); let t = 0; const l = d.getRoot().listNodes().filter(m => m.getMesh()).map(m => { const p = m.getMesh().listPrimitives(), k = p.reduce((s, q) => s + q.getIndices().getCount() / 3, 0); t += k; return `${m.getName()}:${Math.round(k)}${p.length > 1 ? `(${p.length} deler)` : ''}`; });
  console.log('landsby', Math.round(statSync('modeller/ut/landsby.glb').size / 1024) + ' kB', Math.round(t) + ' trekanter', l.join(' '));
}
