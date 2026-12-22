// Leser modell.glb uten three.js og tegner tingene med ren JavaScript. Brukes av 2D-utgaven på TV-en og av vinkler.mjs.
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import OMRADE from './omrade.js';
export const SKJULT = new Set(['hest_manke', 'hest_kode']); // skall som ligger utenpå kroppen og bare vises når de skal lyse
const TYP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, ANT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, DELE = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
export async function lesGlb(buf) {
  await MeshoptDecoder.ready; const d = new DataView(buf), n = d.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, n))), bin = 28 + n, lager = {};
  const vis = i => { if (lager[i]) return lager[i]; const v = j.bufferViews[i], e = v.extensions?.EXT_meshopt_compression; if (!e) return lager[i] = { b: buf, o: bin + (v.byteOffset || 0), s: v.byteStride }; const ut = new Uint8Array(e.count * e.byteStride); MeshoptDecoder.decodeGltfBuffer(ut, e.count, e.byteStride, new Uint8Array(buf, bin + (e.byteOffset || 0), e.byteLength), e.mode, e.filter); return lager[i] = { b: ut.buffer, o: 0, s: e.byteStride }; };
  const les = (i, flyt) => { const a = j.accessors[i], v = vis(a.bufferView), T = TYP[a.componentType], k = ANT[a.type], s = v.s || k * T.BYTES_PER_ELEMENT, ut = flyt ? new Float32Array(a.count * k) : new Uint32Array(a.count), del = flyt && a.normalized ? DELE[a.componentType] : 1; for (let q = 0; q < a.count; q++) { const r = new T(v.b, v.o + (a.byteOffset || 0) + q * s, k); for (let c = 0; c < k; c++) ut[q * k + c] = r[c] / del; } return ut; };
  const ting = {};
  for (const o of j.nodes) { const t = o.name.split('_')[1], a = j.meshes[o.mesh].primitives[0], P = les(a.attributes.POSITION, true), N = les(a.attributes.NORMAL, true), C = les(a.attributes.COLOR_0, true), I = les(a.indices); for (let i = 0; i < P.length; i++) P[i] = P[i] * o.scale[i % 3] + o.translation[i % 3];
    ting[t] = Object.fromEntries(Object.entries(OMRADE[t]).map(([d, [fra, n]]) => [d, { P, N, C, k: 4, I: I.subarray(fra, fra + n) }])); }
  return ting;
}
// Et enkelt fotostudio: ett varmt hovedlys, blått kantlys, himmel over og gulv under, og lyspaneler som speiler seg i lakk og metall.
const nor = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, SOL = nor([-.45, .75, .7]), KANT = nor([.8, .3, -.6]), GLATT = { 1: 0, .8: .55, .6: 1, .4: .8, .2: .2, 0: 0 };
const panel = (x, y, z) => .12 + .5 * Math.max(0, y) + (y > .35 && Math.abs(x + .3) < .45 && z > -.4 ? 1.1 : 0) + (x > .72 && Math.abs(y - .1) < .4 ? .9 : 0) + (y < -.05 && y > -.3 ? -.08 : 0);
// kam: { gir, tipp, zoom, x, y, z } (vinkler i radianer, x y z er punktet som havner midt i bildet). Gir farger, delnummer og punkt i rommet for hver piksel.
export function tegnTing(deler, W, H, { gir = 0, tipp = .2, zoom = 60, x = 0, y = 0, z = 0, avst = 16 }, bareDel) {
  const farge = bareDel ? null : new Uint8ClampedArray(W * H * 4), nr = new Uint8Array(W * H), dyp = new Float32Array(W * H).fill(-1e9), navn = Object.keys(deler), cg = Math.cos(gir), sg = Math.sin(gir), ct = Math.cos(tipp), st = Math.sin(tipp);
  navn.forEach((d, q) => {
    const { P, N, C, k, I } = deler[d]; let i0 = 1e9, i1 = 0; for (const i of I) { if (i < i0) i0 = i; if (i > i1) i1 = i; } const n = P.length / 3, S = new Float32Array(n * 3), R = farge && new Float32Array(n * 3);
    for (let i = i0; i <= i1; i++) {
      const a = P[i * 3] - x, b = P[i * 3 + 1] - y, c = P[i * 3 + 2] - z, X = a * cg + c * sg, Z = -a * sg + c * cg, Y = b * ct - Z * st, D = b * st + Z * ct, f = avst / (avst - D) * zoom; S[i * 3] = W / 2 + X * f; S[i * 3 + 1] = H / 2 - Y * f; S[i * 3 + 2] = D;
      if (!R) continue; const na = N[i * 3], nb = N[i * 3 + 1], nc = N[i * 3 + 2], nx = na * cg + nc * sg, nq = -na * sg + nc * cg, ny = nb * ct - nq * st, nz = nb * st + nq * ct, r = C[i * k], g = C[i * k + 1], bb = C[i * k + 2], m = Math.round(C[i * k + 3] * 5) / 5, gl = GLATT[m] ?? 0;
      const di = Math.max(0, nx * SOL[0] + ny * SOL[1] + nz * SOL[2]), ka = Math.max(0, nx * KANT[0] + ny * KANT[1] + nz * KANT[2]), fr = (1 - Math.max(0, nz)) ** 4, rx = 2 * nz * nx, ry = 2 * nz * ny, rz = 2 * nz * nz - 1, sp = Math.max(0, rx * SOL[0] + ry * SOL[1] + rz * SOL[2]) ** 40, e = panel(rx, ry, rz), hi = .42 + .22 * ny, F = (m === .6 ? .85 : gl * (.05 + .7 * fr));
      for (const [c0, u, kl] of [[0, r, .9], [1, g, .95], [2, bb, 1.2]]) R[i * 3 + c0] = m === 0 ? u * 1.7 : (m === .6 ? u * e * .95 + u * di * .25 : u * (hi * kl + di * [1.15, 1.02, .86][c0]) * (1 - F * .5) + e * F) + sp * gl * .8 + ka * [.10, .14, .26][c0] * (.4 + u) + fr * .06;
    }
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, x0 = S[a], y0 = S[a + 1], x1 = S[b], y1 = S[b + 1], x2 = S[c], y2 = S[c + 1], A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (A >= 0) continue;
      const xa = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), xb = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - .5)), ya = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), yb = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - .5));
      for (let py = ya; py <= yb; py++) for (let px = xa; px <= xb; px++) {
        const u = ((x1 - px - .5) * (y2 - py - .5) - (x2 - px - .5) * (y1 - py - .5)) / A, v = ((x2 - px - .5) * (y0 - py - .5) - (x0 - px - .5) * (y2 - py - .5)) / A, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue;
        const D = u * S[a + 2] + v * S[b + 2] + w * S[c + 2], i = py * W + px; if (D <= dyp[i]) continue; dyp[i] = D; nr[i] = q + 1; if (!R) continue;
        for (let e = 0; e < 3; e++) { const l = u * R[a + e] + v * R[b + e] + w * R[c + e], g = l * (2.51 * l + .03) / (l * (2.43 * l + .59) + .14); farge[i * 4 + e] = 255 * Math.min(1, Math.max(0, g)) ** .4545; } farge[i * 4 + 3] = 255;
      }
    }
  });
  const tilbake = i => { const D = dyp[i], f = avst / (avst - D) * zoom, X = ((i % W) + .5 - W / 2) / f, Y = (H / 2 - (i / W | 0) - .5) / f, b = Y * ct + D * st, Z = -Y * st + D * ct; return [X * cg - Z * sg + x, b + y, X * sg + Z * cg + z]; }; // fra piksel til punkt på tingen
  return { farge, nr, navn, tilbake };
}
