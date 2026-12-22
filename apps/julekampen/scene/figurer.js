// De tolv figurene som 3D-modeller. Hver figur er fire masker (kropp, hode, to armer) med farge
// i hjørnepunktene, så førti spillere bare koster rundt 160 tegnekall.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const farge = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler();
// glod > 1 gjør fargen lysere enn hvit, slik at den lyser i bloom.
export function del(geo, hex, p = [0, 0, 0], s = 1, r = [0, 0, 0], glod = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const S = Array.isArray(s) ? s : [s, s, s];
  g.applyMatrix4(M.compose(new T.Vector3(...p), Q.setFromEuler(EU.set(...r)), new T.Vector3(...S)));
  farge.set(hex).multiplyScalar(glod);
  const n = g.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) farge.toArray(c, i * 3);
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return g;
}
export const smelt = deler => { const g = mergeGeometries(deler); deler.forEach(d => d.dispose()); return g; };
export const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0 });

const kule = new T.SphereGeometry(1, 20, 14), liten = new T.SphereGeometry(1, 10, 8), kjegle = new T.ConeGeometry(1, 1, 18), syl = new T.CylinderGeometry(1, 1, 1, 20), boks = new T.BoxGeometry(1, 1, 1), ring = new T.TorusGeometry(1, .22, 10, 28), kapsel = new T.CapsuleGeometry(1, 1, 4, 10);
const bue = new T.TorusGeometry(1, .16, 6, 14, Math.PI);
const stjerneForm = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })();
export const stjerneGeo = new T.ExtrudeGeometry(stjerneForm, { depth: .28, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }).translate(0, 0, -.14);

const SVART = '#171226', HVIT = '#ffffff';
const oyne = (z, y = .5, d = .17, r = .062, iris) => [-1, 1].flatMap(s => [
  del(liten, iris || SVART, [s * d, y, z], [r, r * 1.25, r * .7]),
  ...(iris ? [del(liten, SVART, [s * d, y, z + r * .5], [r * .35, r * 1, r * .4])] : []),
  del(liten, HVIT, [s * d + r * .3, y + r * .45, z + r * .62], r * .3)]);
const smil = (z, y = .33, b = .1) => del(bue, SVART, [0, y, z], [b, b * .8, b], [0, 0, Math.PI]);
const kinn = (z, y = .4, d = .27, c = '#f58a7c') => [-1, 1].map(s => del(liten, c, [s * d, y, z], [.065, .05, .03]));
const fotter = c => [-1, 1].map(s => del(liten, c, [s * .19, .08, .08], [.16, .09, .23]));
const kropp = (c, mage, mer = []) => [del(kule, c, [0, .5, 0], [.42, .46, .37]), ...(mage ? [del(kule, mage, [0, .48, .09], [.32, .36, .3])] : []), ...mer];
const skjerf = (c, d) => [del(ring, c, [0, .88, 0], [.27, .27, .42], [Math.PI / 2, 0, 0]), del(boks, c, [.17, .68, .34], [.13, .32, .06], [-.15, 0, -.12]), del(boks, d, [.19, .56, .36], [.135, .06, .065], [-.15, 0, -.12])];

const F = [
  { // Nissen
    arm: '#d8202f', vott: '#2e9e74',
    k: () => [...kropp('#d8202f'), ...fotter('#2a1a20'), del(ring, '#22181c', [0, .46, 0], [.4, .35, .22], [Math.PI / 2, 0, 0]), del(boks, '#ffc928', [0, .46, .4], [.16, .13, .05]), del(ring, HVIT, [0, .12, 0], [.3, .27, .4], [Math.PI / 2, 0, 0])],
    h: () => [del(kule, '#ffd0ab', [0, .42, 0], [.4, .4, .37]), del(kule, HVIT, [0, .2, .1], [.39, .32, .32]), del(kule, HVIT, [0, -.02, .16], [.24, .25, .2]), ...[-1, 1].map(s => del(liten, HVIT, [s * .12, .3, .39], [.15, .07, .08], [0, 0, s * -.25])), del(liten, '#ef6f5c', [0, .4, .4], .075), ...oyne(.35, .51, .15), ...kinn(.33, .4, .24),
      del(ring, HVIT, [0, .63, 0], [.33, .31, .42], [Math.PI / 2, 0, 0]), del(kjegle, '#d8202f', [0, .92, -.02], [.36, .62, .34], [-.1, 0, -.12]), del(kjegle, '#b8172a', [.17, 1.17, -.06], [.16, .4, .16], [0, 0, -1.15]), del(liten, HVIT, [.36, 1.1, -.06], .1)],
  },
  { // Reinen
    arm: '#a86d38', vott: '#5a3418',
    k: () => [...kropp('#a86d38', '#dcb383'), ...fotter('#4a2a14'), ...skjerf('#1d8a5b', '#ffc928')],
    h: () => [del(kule, '#b87a42', [0, .44, 0], [.35, .4, .34]), del(kule, '#e6c092', [0, .28, .22], [.24, .19, .22]), del(liten, '#ff2233', [0, .36, .44], .1, [0, 0, 0], 3), ...oyne(.3, .55, .15), smil(.42, .21, .07), ...[-1, 1].flatMap(s => [
      del(liten, '#96602f', [s * .4, .62, 0], [.17, .08, .06], [0, 0, s * .35]), del(kapsel, '#6b4222', [s * .2, .95, 0], [.035, .17, .035], [0, 0, s * -.35]), del(kapsel, '#6b4222', [s * .36, 1.13, 0], [.03, .1, .03], [0, 0, s * -1]), del(kapsel, '#6b4222', [s * .24, 1.2, 0], [.03, .1, .03], [0, 0, s * .2])])],
  },
  { // Snømannen
    arm: '#6b4222', vott: '#d8202f',
    k: () => [...kropp('#ffffff'), ...[.68, .52, .36].map(y => del(liten, SVART, [0, y, .36 - Math.abs(y - .52) * .16], .045)), ...skjerf('#d8202f', '#ffffff')],
    h: () => [del(kule, HVIT, [0, .4, 0], .39), ...oyne(.35, .5, .14), del(kjegle, '#f28322', [0, .4, .52], [.07, .36, .07], [Math.PI / 2, 0, 0]), ...[-2, -1, 0, 1, 2].map(i => del(liten, SVART, [i * .07, .24 + i * i * .014, .36 - Math.abs(i) * .01], .026)),
      del(syl, '#2a2440', [0, .7, 0], [.42, .05, .42]), del(syl, '#2a2440', [0, .9, 0], [.28, .4, .28]), del(syl, '#ffc928', [0, .76, 0], [.287, .09, .287])],
  },
  { // Pepperkaka
    arm: '#a75f26', vott: '#8a4a1a',
    k: () => [del(kule, '#a75f26', [0, .5, 0], [.42, .46, .2]), ...[-1, 1].map(s => del(kapsel, '#a75f26', [s * .2, .14, 0], [.14, .1, .13])), del(liten, '#e3202f', [0, .64, .2], .06), del(liten, '#2e9e74', [0, .44, .21], .06), ...[-1, 1].map(s => del(new T.TorusGeometry(1, .2, 6, 12), HVIT, [s * .2, .1, .02], [.13, .13, .13], [Math.PI / 2, 0, 0]))],
    h: () => [del(syl, '#a75f26', [0, .42, 0], [.45, .24, .45], [Math.PI / 2, 0, 0]), del(new T.TorusGeometry(1, .1, 6, 32), HVIT, [0, .42, .12], [.38, .38, .3]), ...oyne(.14, .48, .15, .07), smil(.14, .33, .13), ...kinn(.13, .36, .26, '#e3202f')],
  },
  { // Marsipangrisen
    arm: '#f7a5b0', vott: '#e27f8e',
    k: () => [...kropp('#ffb0b9', '#ffd0d5'), ...fotter('#e27f8e'), del(new T.TorusGeometry(1, .25, 6, 14, 5), '#f7a5b0', [0, .5, -.4], .09)],
    h: () => [del(kule, '#ffb0b9', [0, .42, 0], [.42, .4, .37]), del(syl, '#f08c99', [0, .36, .37], [.17, .14, .13], [Math.PI / 2, 0, 0]), ...[-1, 1].flatMap(s => [del(liten, '#8f2f44', [s * .06, .36, .44], [.03, .045, .02]), del(kjegle, '#f08c99', [s * .27, .82, 0], [.14, .26, .07], [0, 0, s * -.4])]), ...oyne(.33, .54, .18), smil(.36, .17, .07),
      ...[-1, 1].map(s => del(kjegle, '#d8202f', [s * .13, .86, .1], [.12, .2, .07], [0, 0, s * 1.57])), del(liten, '#a81424', [0, .86, .12], .065)],
  },
  { // Pingvinen
    arm: '#26304f', vott: '#26304f',
    k: () => [...kropp('#26304f', HVIT), ...fotter('#f4a51e'), ...skjerf('#2e9e74', '#ffffff')],
    h: () => [del(kule, '#26304f', [0, .4, 0], [.4, .39, .37]), ...[-1, 1].map(s => del(kule, HVIT, [s * .13, .42, .16], [.2, .23, .23])), ...oyne(.38, .48, .13), del(kjegle, '#f4a51e', [0, .35, .45], [.09, .2, .07], [Math.PI / 2, 0, 0]),
      del(ring, HVIT, [0, .62, 0], [.31, .3, .4], [Math.PI / 2, 0, 0]), del(kule, '#2e9e74', [0, .64, 0], [.34, .32, .33]), del(liten, HVIT, [0, 1, 0], .11)],
  },
  { // Grana
    arm: '#186845', vott: '#7a4a26',
    k: () => [del(syl, '#7a4a26', [0, .12, 0], [.13, .24, .13]), del(kjegle, '#1f7d52', [0, .55, 0], [.58, .75, .58]), ...[0, 1, 2, 3, 4, 5].map(i => del(liten, ['#ff3344', '#ffc928', '#4aa3ff'][i % 3], [Math.sin(i * 1.05) * .5, .27, Math.cos(i * 1.05) * .5], .06, [0, 0, 0], 2))],
    h: () => [del(kjegle, '#23875a', [0, .25, 0], [.48, .7, .48]), del(kjegle, '#2b9a68', [0, .66, 0], [.34, .55, .34]), ...oyne(.42, .16, .15), smil(.46, .04, .1), ...kinn(.42, .06, .25), del(stjerneGeo, '#ffc928', [0, 1.05, 0], .17, [0, 0, 0], 2.4)],
  },
  { // Stjerna
    arm: '#f2a916', vott: '#ffffff',
    k: () => [...kropp('#22366e'), ...fotter('#ffc928'), ...skjerf('#ffc928', '#ffffff')],
    h: () => [del(stjerneGeo, '#ffc928', [0, .5, 0], .52, [0, 0, 0], 1.35), ...oyne(.2, .55, .13), smil(.19, .4, .09), ...kinn(.19, .44, .23)],
  },
  { // Julekatten
    arm: '#40365a', vott: '#2a2240',
    k: () => [...kropp('#40365a', '#5d5080'), ...fotter('#2a2240'), del(new T.TorusGeometry(1, .22, 8, 16, 3.6), '#40365a', [.3, .45, -.42], .25, [0, .6, 0]), ...skjerf('#d8202f', '#ffc928')],
    h: () => [del(kule, '#40365a', [0, .4, 0], [.42, .37, .36]), ...[-1, 1].flatMap(s => [del(kjegle, '#40365a', [s * .25, .8, 0], [.16, .34, .1], [0, 0, s * -.2]), del(kjegle, '#e58a96', [s * .25, .78, .05], [.09, .22, .07], [0, 0, s * -.2]), ...[-1, 1].map(k => del(boks, HVIT, [s * .4, .3 + k * .035, .26], [.3, .012, .012], [0, 0, s * k * .15]))]), ...oyne(.32, .47, .17, .1, '#b9f35a'), del(liten, '#e58a96', [0, .33, .37], [.05, .035, .04]), smil(.35, .25, .06)],
  },
  { // Pinnekjøttet (sauen)
    arm: '#5a4d68', vott: '#3a3044',
    k: () => [del(kule, HVIT, [0, .5, 0], [.36, .38, .32]), ...Array.from({ length: 16 }, (_, i) => { const y = 1 - (i + .5) / 8, r = Math.sqrt(1 - y * y), a = i * 2.4; return del(liten, HVIT, [Math.cos(a) * r * .33, .5 + y * .33, Math.sin(a) * r * .3], .17); }), ...fotter('#3a3044')],
    h: () => [del(kule, '#5a4d68', [0, .36, .06], [.31, .37, .32]), ...[-1, 1].map(s => del(liten, '#4a3f55', [s * .4, .44, 0], [.17, .08, .07], [0, 0, s * -.4])), ...[[0, .74, 0], [.2, .68, .02], [-.2, .68, .02], [0, .68, .2], [0, .66, -.18], [.24, .6, -.14], [-.24, .6, -.14]].map(p => del(liten, HVIT, p, .19)), ...[-1, 1].map(s => del(liten, HVIT, [s * .13, .42, .31], [.09, .1, .06])), ...oyne(.37, .42, .13, .045), del(liten, '#e58a96', [0, .24, .37], [.055, .035, .03]), smil(.35, .15, .06)],
  },
  { // Lutefisken
    arm: '#6d93a8', vott: '#6d93a8',
    k: () => [...kropp('#8fb6c6', '#e4f1f5'), ...fotter('#6d93a8'), del(kjegle, '#6d93a8', [0, .4, -.5], [.32, .4, .06], [1.3, 0, 0])],
    h: () => [del(kule, '#a9cbd8', [0, .42, 0], [.36, .44, .42]), del(kule, '#e4f1f5', [0, .25, .08], [.3, .25, .36]), del(kjegle, '#6d93a8', [0, .92, -.05], [.06, .36, .28]), ...[-1, 1].flatMap(s => [del(liten, HVIT, [s * .25, .56, .24], .14), del(liten, SVART, [s * .28, .57, .35], .07)]), del(new T.TorusGeometry(1, .35, 8, 16), '#f0a090', [0, .28, .42], [.1, .07, .08])],
  },
  { // Appelsinen
    arm: '#e2740f', vott: '#2e9e56',
    k: () => [...kropp('#2c6b4a'), ...fotter('#1c4a32'), ...skjerf('#ffffff', '#f78f1e')],
    h: () => [del(kule, '#f78f1e', [0, .43, 0], .43), del(syl, '#6b4222', [0, .9, 0], [.03, .12, .03]), del(liten, '#2e9e56', [.16, .94, 0], [.17, .03, .09], [0, 0, .35]), ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2; return del(liten, '#6b3512', [Math.cos(a) * .37, .43 + Math.sin(a) * .37, .2], .028); }), ...oyne(.39, .49, .15), smil(.41, .33, .1), ...kinn(.37, .37, .24)],
  },
];
const lager = {};
const armGeo = (f, mik) => [del(kapsel, f.arm, [0, -.17, 0], [.085, .16, .085]), del(liten, f.vott, [0, -.36, .02], .11), ...(mik ? [del(syl, '#2a2440', [0, -.42, .14], [.035, .26, .035], [1.3, 0, 0]), del(liten, '#d9deef', [0, -.36, .3], .08, [0, 0, 0], 1.4)] : [])];
function geoer(i, mik) {
  return lager[i + (mik ? 'm' : '')] ||= (f => ({ k: smelt(f.k()), h: smelt(f.h()), a: smelt(armGeo(f)), m: smelt(armGeo(f, mik)) }))(F[i] || F[0]);
}

export class Skikkelse {
  constructor(i, { mik = false, materiale = mat } = {}) {
    const g = geoer(i, mik), m = geo => { const x = new T.Mesh(geo, materiale); x.castShadow = x.receiveShadow = true; return x; };
    this.rot = new T.Group(); this.indre = new T.Group(); this.rot.add(this.indre);
    this.kropp = m(g.k); this.hode = m(g.h); this.hode.position.y = .86;
    this.av = m(g.a); this.ah = m(g.m); this.av.position.set(-.4, .76, 0); this.ah.position.set(.4, .76, 0);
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
    const m = this.modus;
    if (gaar) { y = Math.abs(Math.sin(this.takt)) * .28; vz = Math.sin(this.takt) * .1; ax = Math.sin(this.takt) * .7; bx = -ax; ry = 0; }
    else if (m === 'jubel') { y = Math.abs(Math.sin(f * 6)) * .5; A = B = 2.5 + Math.sin(f * 12) * .3; nikk = -.15; }
    else if (m === 'trist') { nikk = .42; ry = Math.sin(f * 1.6) * .22; A = B = .08; lene = .1; }
    else if (m === 'dans') { y = Math.abs(Math.sin(f * 4.2)) * .13; vz = Math.sin(f * 4.2) * .13; A = 1.1 + Math.sin(f * 4.2) * .7; B = 1.1 - Math.sin(f * 4.2) * .7; }
    else if (m === 'svart') { B = 2.75 + Math.sin(f * 5) * .15; nikk = -.06; }
    else if (m === 'dra') { lene = .28; ax = -1.2 + Math.sin(f * 16) * .6; bx = -1.2 - Math.sin(f * 16) * .6; }
    else if (m === 'prat') { bx = -1.75; B = -.25; A = .7 + Math.sin(f * 3.1) * .5; nikk = Math.sin(f * 9) * .08; ry = Math.sin(f * 1.1) * .3; y = Math.abs(Math.sin(f * 4.5)) * .05; }
    const p = this.trykk > 0 ? Math.sin(this.trykk * 9) * .22 * this.trykk : 0, pust = Math.sin(f * 2) * .012;
    indre.position.y = y + (this.hoyde || 0) + this.fall; indre.rotation.set(lene, 0, vz); indre.scale.set(1 + p, 1 - p + pust, 1 + p);
    hode.rotation.set(nikk, ry, Math.sin(f) * .03); av.rotation.set(ax, 0, -A); ah.rotation.set(bx, 0, B);
  }
}
