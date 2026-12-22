// Figurene og alt annet fra Blender. Fargen i hjørnepunktene har bakt skygge i seg, og alfakanalen
// forteller hvor mye punktet lyser selv (1 = ingenting), så hele verden klarer seg med ett materiale.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const deler = {};
const stjerneForm = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })();
export const stjerneGeo = new T.ExtrudeGeometry(stjerneForm, { depth: .28, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }).translate(0, 0, -.14);
export async function hent(url) {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { if (!o.isMesh) return; const q = new T.BufferGeometry(); q.setIndex(o.geometry.index); for (const [n, a] of Object.entries(o.geometry.attributes)) if (['position', 'normal', 'color'].includes(n)) { const F = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) F[i * a.itemSize + k] = a.getComponent(i, k); q.setAttribute(n, new T.BufferAttribute(F, a.itemSize)); } q.applyMatrix4(o.matrixWorld); deler[o.name || o.parent.name] = q; });
}
const farge = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler();
// glod > 1 gjør fargen lysere enn hvit, slik at den lyser i bloom.
export function del(geo, hex, p = [0, 0, 0], s = 1, r = [0, 0, 0], glod = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const S = Array.isArray(s) ? s : [s, s, s];
  g.applyMatrix4(M.compose(new T.Vector3(...p), Q.setFromEuler(EU.set(...r)), new T.Vector3(...S)));
  farge.set(hex);
  const n = g.attributes.position.count, c = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { farge.toArray(c, i * 4); c[i * 4 + 3] = 1 - (glod - 1) / 3; }
  g.setAttribute('color', new T.BufferAttribute(c, 4));
  return g;
}
export const smelt = deler => { const g = mergeGeometries(deler); deler.forEach(d => d.dispose()); return g; };
// Kantlys gir leketøysglans, og alfakanalen gir selvlysende deler.
export function lys(m, kant = .5) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    #ifdef USE_COLOR_ALPHA
    totalEmissiveRadiance += vColor.rgb * (1. - vColor.a) * 3.6; diffuseColor.a = 1.;
    #endif
    totalEmissiveRadiance += diffuseColor.rgb * vec3(.75, .85, 1.25) * pow(clamp(1. - dot(normal, normalize(vViewPosition)), 0., 1.), 3.) * ${kant.toFixed(2)};`); };
  return m;
}
export const mat = lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0 }));
export class Skikkelse {
  constructor(i, { mik = false } = {}) {
    const m = n => { const x = new T.Mesh(deler[n], mat); x.castShadow = x.receiveShadow = true; return x; };
    this.rot = new T.Group(); this.indre = new T.Group(); this.rot.add(this.indre);
    this.kropp = m(`f${i}k`); this.hode = m(`f${i}h`); this.hode.position.y = .86;
    this.av = m(`f${i}a`); this.ah = m(mik ? 'f0m' : `f${i}a`); this.av.position.set(-.4, .76, 0); this.ah.position.set(.4, .76, 0); if (!mik) this.ah.scale.x = -1;
    this.indre.add(this.kropp, this.hode, this.av, this.ah);
    this.pos = this.rot.position; this.mal = new T.Vector3(); this.vend = 0; this.modus = 'ro'; this.fase = Math.random() * 6; this.hopp = 0; this.fart = 5; this.fall = 0; this.takt = 0; this.mik = mik;
  }
  hoppOpp(v = 5) { if (this.hopp <= 0 && !this.fart0) { this.fart0 = v; this.hoyde = .001; } }
  steg(t, dt) {
    const { pos, mal, indre, hode, av, ah } = this, f = t + this.fase;
    const dx = mal.x - pos.x, dz = mal.z - pos.z, d = Math.hypot(dx, dz), gaar = d > .06;
    if (gaar) { const s = Math.min(1, this.fart * dt * (1 + d * .12) / d); pos.x += dx * s; pos.z += dz * s; this.takt += dt * 11; } else this.takt = 0;
    pos.y += (mal.y - pos.y) * Math.min(1, dt * 7);
    if (this.fall > 0) { this.fallV = (this.fallV || 0) + 22 * dt; this.fall = Math.max(0, this.fall - this.fallV * dt); if (!this.fall) { this.fallV = 0; this.trykk = 1; } }
    if (this.fart0) { this.hoyde += this.fart0 * dt; this.fart0 -= 16 * dt; if (this.hoyde <= 0) { this.hoyde = 0; this.fart0 = 0; this.trykk = .7; } }
    this.trykk = Math.max(0, (this.trykk || 0) - dt * 3.5);
    let vinkel = gaar && d > .4 ? Math.atan2(dx, dz) : this.vend, a = ((vinkel - this.rot.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    this.rot.rotation.y += a * Math.min(1, dt * 9);
    let y = 0, vz = 0, lene = 0, nikk = Math.sin(f * 1.3) * .05, ry = Math.sin(f * .7) * .16, A = .25 + Math.sin(f * 2) * .07, B = A, ax = 0, bx = 0;
    const m = this.modus; let lav = 1;
    if (gaar) { y = Math.abs(Math.sin(this.takt)) * .28; vz = Math.sin(this.takt) * .1; ax = Math.sin(this.takt) * .7; bx = -ax; ry = 0; }
    else if (m === 'jubel') { y = Math.abs(Math.sin(f * 6)) * .5; A = B = 2.5 + Math.sin(f * 12) * .3; nikk = -.15; }
    else if (m === 'trist') { nikk = .42; ry = Math.sin(f * 1.6) * .22; A = B = .08; lene = .1; }
    else if (m === 'dans') { y = Math.abs(Math.sin(f * 4.2)) * .13; vz = Math.sin(f * 4.2) * .13; A = 1.1 + Math.sin(f * 4.2) * .7; B = 1.1 - Math.sin(f * 4.2) * .7; }
    else if (m === 'svart') { B = 2.75 + Math.sin(f * 5) * .15; nikk = -.06; }
    else if (m === 'dra') { lene = .28; ax = -1.2 + Math.sin(f * 16) * .6; bx = -1.2 - Math.sin(f * 16) * .6; }
    else if (m === 'dukk') { y = -.06; lene = .3; A = B = 2.8; nikk = .3; lav = .66; }
    else if (m === 'skrem') { A = B = 1.9 + Math.sin(f * 14) * .25; lene = .22; nikk = Math.sin(f * 17) * .09; y = Math.abs(Math.sin(f * 9)) * .1; }
    else if (m === 'prat') { bx = -1.75; B = -.25; A = .7 + Math.sin(f * 3.1) * .5; nikk = Math.sin(f * 9) * .08; ry = Math.sin(f * 1.1) * .3; y = Math.abs(Math.sin(f * 4.5)) * .05; }
    const p = this.trykk > 0 ? Math.sin(this.trykk * 9) * .22 * this.trykk : 0, pust = Math.sin(f * 2) * .012;
    indre.position.y = y + (this.hoyde || 0) + this.fall; indre.rotation.set(lene, 0, vz); indre.scale.set(1 + p, (1 - p + pust) * lav, 1 + p);
    hode.rotation.set(nikk, ry, Math.sin(f) * .03); av.rotation.set(ax, 0, -A); ah.rotation.set(bx, 0, B);
  }
}
