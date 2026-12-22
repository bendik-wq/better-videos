// Pakker modellene mye tettere enn prøvebenken gjør: én mesh per ting, der delene ligger etter hverandre i indeksen, og 8 bit farger og normaler. Kjør alltid begge etter `node leker/benk.mjs modell delen`:
//   node leker/delen/pakk.mjs && node leker/delen/vinkler.mjs
import { writeFileSync } from 'node:fs'; import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import * as F from '@gltf-transform/functions'; import { MeshoptEncoder as M } from 'meshoptimizer';
await M.ready; const d = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read('.gen/lek-delen.glb'), TR = 4095, ting = {}, omrade = {}; await d.transform(F.dedup());
for (const n of d.getRoot().listNodes()) { if (!n.getMesh()) continue; const [, t, del] = n.getName().split('_'); for (const p of n.getMesh().listPrimitives()) (ting[t] ||= []).push([del, p]); }
const j = { asset: { version: '2.0' }, extensionsUsed: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], extensionsRequired: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], buffers: [{ byteLength: 0 }, { byteLength: 0, extensions: { EXT_meshopt_compression: { fallback: true } } }], materials: [{}], bufferViews: [], accessors: [], meshes: [], nodes: [], scenes: [{ nodes: [] }], scene: 0 }, biter = []; let o0 = 0, o1 = 0;
const legg = (data, count, byteStride, mode, filter, acc) => { const e = M.encodeGltfBuffer(data, count, byteStride, mode); biter.push(Buffer.from(e), Buffer.alloc(-e.length & 3)); j.bufferViews.push({ buffer: 1, byteOffset: o1, byteLength: count * byteStride, ...(mode === 'ATTRIBUTES' ? { byteStride } : {}), extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: o0, byteLength: e.length, byteStride, count, mode, ...(filter ? { filter } : {}) } } }); o0 += e.length + (-e.length & 3); o1 += count * byteStride + (-count * byteStride & 3); j.accessors.push({ bufferView: j.bufferViews.length - 1, count, ...acc }); return j.accessors.length - 1; };
for (const [t, liste] of Object.entries(ting)) {
  liste.sort((a, b) => (a[0] === 'rest') - (b[0] === 'rest') || a[0].localeCompare(b[0])); let lo = [1e9, 1e9, 1e9], hi = -1e9; const P = [], N = [], C = [], I = [], v = []; omrade[t] = {};
  for (const [, p] of liste) for (let i = 0, a = p.getAttribute('POSITION'), e = []; i < a.getCount(); i++) { a.getElement(i, e); e.forEach((x, k) => { lo[k] = Math.min(lo[k], x); }); }
  for (const [, p] of liste) for (let i = 0, a = p.getAttribute('POSITION'), e = []; i < a.getCount(); i++) { a.getElement(i, e); e.forEach((x, k) => { hi = Math.max(hi, x - lo[k]); }); }
  const s = hi / TR; let bunn = 0;
  for (const [del, p] of liste) {
    // Like punkter slås sammen etter avrundingen
    const kart = new Map(), idx = [], pt = [], a = ['POSITION', 'NORMAL', 'COLOR_0'].map(k => p.getAttribute(k)), src = p.getIndices().getArray();
    for (const q of src) { const [x, n, c] = a.map(b => b.getElement(q, [])), r = [...x.map((v, k) => Math.round((v - lo[k]) / s)), ...n.map(v => Math.round(v * 60) / 60), ...c.map(v => Math.round(v * 255))], key = r.join(); let i = kart.get(key); if (i == null) { kart.set(key, i = pt.length); pt.push(r); } idx.push(i); }
    const ren = []; for (let i = 0; i < idx.length; i += 3) { const [x, y, z] = [0, 1, 2].map(k => pt[idx[i + k]].slice(0, 3).join()); if (x !== y && y !== z && x !== z) ren.push(idx[i], idx[i + 1], idx[i + 2]); }
    const ni = new Uint32Array(ren), [om, antall] = M.reorderMesh(ni, true, true), ny = Array(antall); om.forEach((til, fra) => { if (til !== 0xffffffff) ny[til] = pt[fra]; });
    omrade[t][del] = [I.length, ni.length]; for (const q of ni) I.push(q + bunn); for (const r of ny) { P.push(r[0], r[1], r[2], 0); N.push(r[3], r[4], r[5], 0); C.push(r[6], r[7], r[8], r[9]); } bunn += antall;
  }
  if (bunn > 65535) throw Error(t + ' er for stor'); const n = bunn;
  const attr = { POSITION: legg(new Uint8Array(new Uint16Array(P).buffer), n, 8, 'ATTRIBUTES', '', { componentType: 5123, type: 'VEC3', min: [0, 0, 0], max: [TR, TR, TR] }), NORMAL: legg(M.encodeFilterOct(new Float32Array(N), n, 4, 8), n, 4, 'ATTRIBUTES', 'OCTAHEDRAL', { componentType: 5120, normalized: true, type: 'VEC3' }), COLOR_0: legg(new Uint8Array(C), n, 4, 'ATTRIBUTES', '', { componentType: 5121, normalized: true, type: 'VEC4' }) };
  j.meshes.push({ primitives: [{ attributes: attr, indices: legg(new Uint8Array(new Uint16Array(I).buffer), I.length, 2, 'TRIANGLES', '', { componentType: 5123, type: 'SCALAR' }), material: 0 }] }); j.nodes.push({ name: 'delen_' + t, mesh: j.meshes.length - 1, scale: [s, s, s], translation: lo }); j.scenes[0].nodes.push(j.nodes.length - 1);
}
j.buffers[0].byteLength = o0; j.buffers[1].byteLength = o1; let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc(-t.length & 3, 32)]);
const hode = Buffer.alloc(20), b2 = Buffer.alloc(8); hode.write('glTF', 0); hode.writeUInt32LE(2, 4); hode.writeUInt32LE(28 + t.length + o0, 8); hode.writeUInt32LE(t.length, 12); hode.write('JSON', 16); b2.writeUInt32LE(o0, 0); b2.write('BIN\0', 4);
const ut = Buffer.concat([hode, t, b2, ...biter]); writeFileSync('leker/delen/modell.glb', ut); writeFileSync('leker/delen/omrade.js', '// Laget av pakk.mjs: hvor i indeksen hver del ligger, [start, antall]\nexport default ' + JSON.stringify(omrade) + ';\n');
console.log('leker/delen/modell.glb', Math.round(ut.length / 1024) + ' kB', Object.entries(omrade).map(([t, o]) => t + ' ' + Object.values(o).reduce((a, b) => a + b[1], 0) / 3).join(', '));
