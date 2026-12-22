// Grunnformene til figurene. Blender (lag.py) smelter dem sammen, legger på strikk og baker skygger.
import * as T from 'three';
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
  g.userData = { hex, glod, type: geo.type };
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return g;
}
export const smelt = deler => { const g = mergeGeometries(deler); deler.forEach(d => d.dispose()); return g; };
const kule = new T.SphereGeometry(1, 20, 14), liten = new T.SphereGeometry(1, 10, 8), kjegle = new T.ConeGeometry(1, 1, 18), syl = new T.CylinderGeometry(1, 1, 1, 20), boks = new T.BoxGeometry(1, 1, 1), ring = new T.TorusGeometry(1, .22, 10, 28), kapsel = new T.CapsuleGeometry(1, 1, 4, 10);
const bue = new T.TorusGeometry(1, .16, 6, 14, Math.PI);
const stjerneForm = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })();
const stjerneGeo = new T.ExtrudeGeometry(stjerneForm, { depth: .28, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }).translate(0, 0, -.14);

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
  { // Kullnissen, den slemme i «Press lykken»
    arm: '#3a2b3d', vott: '#1c1420',
    k: () => [...kropp('#3a2b3d', '#5a4258'), ...fotter('#1c1420'), del(ring, '#8f8fa3', [0, .62, 0], [.41, .4, .16], [Math.PI / 2, 0, .3]), del(kule, '#6b4a2c', [0, .62, -.42], [.34, .4, .28]), ...[[-.12, .98, -.4], [.12, 1, -.45], [0, 1.05, -.34]].map(p => del(liten, '#17131a', p, .12))],
    h: () => [del(kule, '#3a2b3d', [0, .4, 0], [.42, .4, .38]), ...[-1, 1].flatMap(s => [del(kapsel, '#d8c7a0', [s * .3, .82, 0], [.075, .15, .075], [0, 0, s * -.55]), del(kapsel, '#d8c7a0', [s * .4, 1.08, .02], [.05, .12, .05], [0, 0, s * .25]), del(kjegle, '#3a2b3d', [s * .47, .48, 0], [.12, .34, .06], [0, 0, s * -1.3]), del(liten, '#ff3b1e', [s * .16, .5, .33], [.095, .075, .05], [0, 0, s * .4], 3), del(liten, SVART, [s * .15, .5, .375], .032), del(boks, '#1c1420', [s * .17, .61, .35], [.2, .05, .06], [0, 0, s * .45])]), del(bue, SVART, [0, .3, .37], [.19, .13, .1], [0, 0, Math.PI]), ...[-1, 1].map(s => del(kjegle, HVIT, [s * .1, .25, .385], [.03, .08, .03], [Math.PI, 0, 0])), del(kjegle, '#d8202f', [0, .88, -.05], [.2, .34, .2], [-.2, 0, .5]), del(liten, HVIT, [-.12, 1.05, -.08], .06), del(liten, '#c22a3c', [0, .13, .39], [.07, .13, .03])],
  },
];
const armGeo = (f, mik) => [del(kapsel, f.arm, [0, -.17, 0], [.085, .16, .085]), del(liten, f.vott, [0, -.36, .02], .115), ...(mik ? [del(syl, '#2a2440', [0, -.42, .14], [.035, .26, .035], [1.3, 0, 0]), del(liten, '#d9deef', [0, -.36, .3], .08, [0, 0, 0], 1.4)] : [])];
export { F, armGeo };
