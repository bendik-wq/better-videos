// Pakker modellene fra Blender til små filer i modeller/ut/, som bygg.mjs legger inn i Workeren.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt, simplify } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'; import { mkdirSync, statSync } from 'node:fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready; mkdirSync('modeller/ut', { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const n of ['landsby', ...Array.from({ length: 13 }, (_, i) => 'fig' + i)]) {
  const fig = n.startsWith('fig'), d = await io.read(`.gen/${fig ? 'figurer' : n}.glb`); // én fil per figur, så mobilen bare henter sin egen
  if (fig) for (const m of d.getRoot().listNodes()) if (m.getMesh() && !new RegExp(`^f${n.slice(3)}[a-z]$`).test(m.getName())) { m.getMesh().dispose(); m.dispose(); }
  await d.transform(dedup(), weld(), prune({ keepAttributes: true }), ...(fig ? [simplify({ simplifier: MeshoptSimplifier, ratio: .4, error: .004 })] : []), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 13, quantizeNormal: 9, quantizeColor: 12 }));
  await io.write(`modeller/ut/${n}.glb`, d); console.log(n, Math.round(statSync(`modeller/ut/${n}.glb`).size / 1024) + ' kB');
  let t = 0; const rad = []; for (const m of d.getRoot().listNodes()) { const p = m.getMesh()?.listPrimitives()[0]; if (!p) continue; const k = p.getIndices().getCount() / 3; t += k; rad.push(`${m.getName()}:${Math.round(k)}/${p.listSemantics().join('+')}/${p.getAttribute('COLOR_0')?.getElementSize()}`); } console.log(Math.round(t), rad.join(' ').slice(0, 1500));
}
