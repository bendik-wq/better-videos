// Skrothoppet i 3D: et tårnhøyt tilløp av planker og polkagris, en lang snøbakke med meterstreker, fakler og heiagjeng, og tre dommere på sletta.
// Fysikken regner x langs bakken og y oppover, med hoppkanten i (0, 0). Hele bakken er løftet, så sletta ligger i høyden null i scenen.
import { DELER, RUTER } from '../felles/skrot/deler.js';
import { kjor, sted } from '../felles/skrot/fysikk.js';
import { lagHylle, skjulLandsby } from '../felles/skrot/hylle.js';
import { delt, regnTurer } from '../felles/skrot/regi.js';
import { BANE, KANT, METER, TILLOP, TOPP, bakke, ferdig, meter, skinneVinkel, staar } from './bane.js';
const X0 = -120, Y0 = 91.56, Z0 = 330, SLETTE = 214, KPUNKT = 240, R = RUTER.hopp, PI = Math.PI;
const turen = (f, fro) => kjor(R, f, { ...BANE, fro });
// Hvor i x ligger m meter målt langs bakken?
const strek = (() => { const l = [[0, 0]]; let s = 0; for (let x = 0; x < 430; x += .5) { const h = bakke(x + .5) - bakke(x || .001); s += Math.sqrt(.25 + h * h) * METER; l.push([s, x + .5]); } return m => { let i = 1; while (i < l.length - 1 && l[i][0] < m) i++; const [a, b] = [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * (m - a[0]) / (b[0] - a[0]); }; })();

export default (k, S) => {
  const { T, V3, klem, mot, mat, del, smelt, deler: D } = k, gr = k.gruppe, sc = gr.parent, lite = k.kvalitet > 1, N = Math.max(2, S.spillere.length), O = new T.Object3D(), C = new T.Color(), G = delt(S);
  const glatt = u => { u = klem(u); return u * u * (3 - 2 * u); }, W = (x, y, z = 0) => V3(X0 + x, Y0 + y, Z0 + z); let fro = 41; const rnd = () => (fro = fro * 16807 % 2147483647) / 2147483647;
  const DZ = Math.min(2.9, 23 / (N - 1)), HALV = Math.max(6.5, (N - 1) * DZ / 2 + 2.2), bane = i => ((N - 1) / 2 - i) * DZ;
  const nett = (g, m = mat, skygge = true) => { const o = new T.Mesh(g, m); o.castShadow = skygge; o.receiveShadow = true; gr.add(o); return o; }, mange = (g, n, m = mat, skygge = true) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = skygge; o.receiveShadow = true; gr.add(o); return o; };
  const sett = (I, i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) => { O.position.set(X0 + x, Y0 + y, Z0 + z); O.rotation.set(rx, ry, rz); typeof s === 'number' ? O.scale.setScalar(s) : O.scale.set(...s); O.updateMatrix(); I.setMatrixAt(i, O.matrix); };
  const boks = (w, h, d, f, p, rot, glod) => del(new T.BoxGeometry(w, h, d), f, [X0 + p[0], Y0 + p[1], Z0 + p[2]], 1, rot, glod), kule = (r, f, p, s = 1, glod, n = 10) => del(new T.SphereGeometry(r, n, Math.ceil(n * .7)), f, p, s, undefined, glod), ror = (a, b, h, f, p, rot, glod, n = 10) => del(new T.CylinderGeometry(a, b, h, n), f, p, 1, rot, glod), her = (x, y, z) => [X0 + x, Y0 + y, Z0 + z];

  // --- Landsbyen skjules, og fjellene stilles på rekke bak bakken. Lysene henges i en gruppe som følger kameraet ned bakken, ellers mangler skyggene høyt oppe ---
  const vis = skjulLandsby(k, { taake: .0036 }); vis.fjellrekke(X0 - 210, Z0 - 285, 150);
  const lysG = new T.Group(), lamper = sc.children.filter(o => o.isDirectionalLight || o.isPointLight), mal = lamper.filter(o => o.target).map(o => o.target), sol = lamper.find(o => o.castShadow), kasse = sol && ['left', 'right', 'top', 'bottom'].map(n => sol.shadow.camera[n]); gr.add(lysG); lysG.add(...lamper, ...mal);
  const skygge = b => { if (!sol || sol.shadow.camera.right === b) return; const c = sol.shadow.camera; c.left = -b; c.right = b; c.top = b * .85; c.bottom = -b * .85; c.updateProjectionMatrix(); };

  // --- Snøen. Høyden er lik fysikken i hele hoppbredden, og går over i skog og hauger på sidene ---
  const hoyde = (x, z) => { const a = Math.abs(z) - HALV - 4, bak = z < 0 ? glatt(a / 46) : 0, fr = z > 0 ? glatt(a / 34) : 0, bunn = x < 0 ? -KANT - 22 * glatt((-x - 9) / 30) : bakke(x); return bunn + bak * (15 + 4 * Math.sin(x * .05 + 1)) - fr * 7 + glatt(a / 9) * (Math.sin(x * .21 + z * .13) * .55 + Math.sin(x * .47 - z * .31) * .2) + glatt((x - 385) / 50) * 14; };
  { const bx = 590, nx = lite ? 200 : 330, z0 = -130, z1 = 76, nz = lite ? 36 : 62, g = new T.PlaneGeometry(bx, z1 - z0, nx, nz).rotateX(-PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 205, z = p.getZ(i) + (z0 + z1) / 2, inn = Math.abs(z) < HALV + 3; p.setXYZ(i, X0 + x, Y0 + hoyde(x, z), Z0 + z); C.set(inn ? '#c9d6f5' : '#b4c4ee').multiplyScalar(.95 + .05 * Math.sin(x * .3) * Math.sin(z * .4 + x * .07)).toArray(c, i * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); nett(g, k.lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, emissive: '#1b2a63', emissiveIntensity: .32 }), .25, { filt: .8, storrelse: .22 }), false).frustumCulled = false; }
  const helning = x => Math.atan((hoyde(x + .3, 0) - hoyde(x - .3, 0)) / .6);

  // --- Strekene over bakken, og skiltene med meter på den andre siden ---
  const sk = k.skrift('0123456789'), siffer = sk.children.map(o => { const I = new T.InstancedMesh(o.geometry, o.material, 40); I.count = 0; I.castShadow = true; I.frustumCulled = false; gr.add(I); return I; }), Mt = new T.Matrix4();
  const tall = (t, M, s) => { const br = c => siffer[+c].geometry.userData.b * 1.02 * s; let x = -[...t].reduce((a, c) => a + br(c), 0) / 2; for (const c of t) { const I = siffer[+c]; if (I.count < 40) { I.setMatrixAt(I.count++, Mt.makeTranslation(x, 0, 0).scale(V3(s, s, s)).premultiply(M)); I.instanceMatrix.needsUpdate = true; } x += br(c); } };
  { const L = [], zs = -HALV - 4.6; for (let m = 40; m <= 480; m += 20) { const x = strek(m), h = helning(x), y = bakke(x), stor = m % 100 === 0, kp = m === KPUNKT, s = stor ? 4.4 : 2.7;
      L.push(boks(kp ? 1.1 : stor ? .6 : .26, .08, 2 * HALV + (kp ? 7 : 4), kp ? '#ff2f45' : stor ? '#3d63d8' : '#7fa0e8', [x, y + .03, 0], [0, 0, h], kp ? 1.25 : 1));
      const b = String(m).length * s * .62 + .7, yy = hoyde(x, zs); for (const q of [-1, 1]) L.push(ror(.14, .17, 2.2, '#8a5a33', her(x + q * b * .36, yy + .9, zs))); L.push(boks(b, .3, .8, kp ? '#c9152c' : '#a8432f', [x, yy + 1.85, zs]), boks(b * .97, .16, .7, '#f4f8ff', [x, yy + 2.05, zs]));
      O.position.set(...her(x, yy + 2.1, zs)); O.rotation.set(-.06, 0, 0); O.scale.setScalar(1); O.updateMatrix(); tall(String(m), O.matrix.clone(), s); }
    const xk = strek(KPUNKT), F = []; for (const z of [-HALV - 2.6, HALV + 2.6]) { const y = hoyde(xk, z); for (let i = 0; i < 9; i++) F.push(ror(.2, .2, .7, i % 2 ? '#ffffff' : '#d8202f', her(xk, y + .35 + i * .7, z))); F.push(kule(.5, '#ff5a4a', her(xk, y + 6.7, z), 1, 2.4)); } nett(smelt([...L, ...F])).frustumCulled = false; }

  // --- Tilløpet: snø på et dekke av planker, båret av et tårn av stolper, med polkagris og lyspærer langs kanten ---
  const spor = []; { let x = TOPP[0], y = TOPP[1]; for (let i = 0; i <= 136; i++) { const g = i * TILLOP / 136, v = skinneVinkel(g); spor.push([x, y, v]); x += Math.cos(v) * TILLOP / 136; y += Math.sin(v) * TILLOP / 136; } }
  const dekk = (i, ned = .3) => { const [x, y, v] = spor[i]; return [x + Math.sin(v) * ned, y - Math.cos(v) * ned, v]; };
  { const L = [], bred = 2 * HALV, RA = ['#8a5a33', '#7a4c2a', '#95663c', '#825230'];
    for (let i = 2; i <= 134; i += 4) { const [x, y, v] = dekk(i, .62); L.push(boks(.94, .3, bred + 1.2, RA[(i >> 2) % 4], [x, y, 0], [0, 0, v])); const [sx, sy] = dekk(i, .4); L.push(boks(1.06, .2, bred, i > 126 ? '#5fe08a' : '#eef3ff', [sx, sy, 0], [0, 0, v], i > 126 ? 1.12 : 1)); }
    for (let i = 0; i < N; i++) for (const q of [-.34, .34]) for (let j = 2; j < 126; j += 4) { const [x, y, v] = dekk(j, .29); L.push(boks(1.06, .03, .13, '#a9bdf0', [x, y, bane(i) + q], [0, 0, v])); } // skisporene
    for (const s of [-1, 1]) { const z = s * (HALV + .45); for (let i = 0; i <= 134; i += 4) { const [x, y, v] = dekk(i, -.25), r = (i >> 2) % 2; L.push(boks(1.04, .7, .3, r ? '#ffffff' : '#d8202f', [x, y, z], [0, 0, v])); if (i % 8 === 0) L.push(kule(.2, ['#ffd98a', '#ff6a78', '#7fc0ff', '#7ff0b0'][(i >> 3) % 4], her(x, y + .55, z), 1, 2.4, 7)); } }
    // tårnet
    const XS = [4, 22, 40, 58, 76, 94, 112, 130]; for (const [j, i] of XS.entries()) { const [x, y] = dekk(i, .8); for (const z of [-HALV, 0, HALV]) { const b = hoyde(x, z) - .5, h = y - b; L.push(boks(.62, h, .62, RA[j % 4], [x, b + h / 2, z])); if (z === HALV) for (let q = 0; q < h; q += 2.4) L.push(boks(.7, .5, .7, '#f3f6ff', [x, b + q + 1, z])); }
      if (!j) continue; const [x1, y1] = dekk(XS[j - 1], .8); for (const z of [-HALV, HALV]) { const b = Math.max(hoyde(x, z), hoyde(x1, z)), h = Math.min(y, y1) - b, etg = Math.max(1, Math.round(h / 7)), dx = x - x1; for (let e = 0; e < etg; e++) { const y0 = b + h * e / etg, hh = h / etg; if (hh < 1.4) continue; for (const q of [-1, 1]) L.push(boks(Math.hypot(dx, hh), .3, .22, '#6b4326', [(x + x1) / 2, y0 + hh / 2, z + q * .12], [0, 0, q * Math.atan2(hh, dx)])); L.push(boks(dx, .34, .34, '#95663c', [(x + x1) / 2, y0 + hh, z])); } } }
    // fronten under hoppkanten: planker, lysrekke og en rød leppe
    const [kx, ky] = dekk(136, .5); L.push(boks(.4, .8, bred + 1.6, '#d8202f', [kx + .1, ky, 0], undefined, 1.1)); for (let i = 0; i < 18; i++) L.push(boks(.3, 5.6, bred / 18 - .08, RA[i % 4], [kx - .5, -3.4, -HALV + (i + .5) * bred / 18])); for (let i = 0; i <= 14; i++) L.push(kule(.2, '#ffd98a', her(kx + .35, ky, -HALV + i * bred / 14), 1, 2.6, 7));
    // startplassen øverst, med tak, grantrær og en stjerne
    const [tx, ty] = spor[0]; L.push(boks(9, .5, bred + 3, '#7a4c2a', [tx - 4.6, ty - .75, 0]), boks(9, .16, bred + 2.6, '#eef3ff', [tx - 4.6, ty - .44, 0])); for (const s of [-1, 1]) for (const x of [-8.6, -4.6]) { const b = hoyde(tx + x, s * HALV), h = ty - 1 - b; L.push(boks(.62, h, .62, '#7a4c2a', [tx + x, b + h / 2, s * HALV])); }
    for (const z of [-HALV - .8, HALV + .8]) { for (let i = 0; i < 14; i++) L.push(ror(.32, .32, .8, i % 2 ? '#ffffff' : '#d8202f', her(tx - 1, ty + .2 + i * .8, z), undefined, 1, 14)); for (let i = 0; i <= 8; i++) { const v = i / 8 * PI; L.push(kule(.36, i % 2 ? '#ffffff' : '#d8202f', her(tx - 1 - 1.3 + Math.cos(v) * 1.3, ty + 11.2 + Math.sin(v) * 1.3, z), 1, 1, 10)); } } // to store polkagrisstokker
    nett(smelt(L)).frustumCulled = false; }
  { const t = k.skrift('Skrothoppet'), s = Math.min(1.9, 2 * 13 / t.userData.w); t.scale.setScalar(s); t.position.copy(W(-14.5, -4.6, HALV + 1)); t.rotation.z = -.12; gr.add(t); }

  // --- Skogen, heiagjengen, faklene ---
  for (let bit = -80; bit < 400; bit += 68) { const l = []; for (let i = 0; i < (lite ? 20 : 36); i++) { const x = bit + rnd() * 68, z = -HALV - 17 - rnd() ** 1.3 * 80; if (Math.abs(x - SLETTE) < 34 && z > -HALV - 30) continue; l.push([x, z, .95 + rnd() * .9 + (-z - HALV) / 90]); } if (bit < 330) for (let i = 0; i < 3; i++) l.push([bit + rnd() * 68, HALV + 40 + rnd() * 20, 1.1]); const I = mange(D.gran1, l.length, mat, false); l.forEach(([x, z, s], i) => sett(I, i, x, hoyde(x, z) - .1, z, s, 0, i * 1.7)); I.computeBoundingSphere(); }
  { const l = []; for (let x = -52; x < 390; x += 62) l.push([x + 9, -HALV - 13.5 - (x % 3)]); const I = mange(D.gran0, l.length); l.forEach(([x, z], i) => sett(I, i, x, hoyde(x, z) - .1, z, 1.3 + i % 3 * .25, 0, i)); I.frustumCulled = false; }
  const folk = [], stolper = []; { const tribune = (x, z, len, rader) => { for (let r = 0; r < rader; r++) { const zz = z - r * 1.7; stolper.push([x, zz, len, r]); for (let i = 0; i < len / 1.25; i++) if (rnd() > .1) folk.push([x - len / 2 + (i + .5) * 1.25 + (r % 2) * .5, hoyde(x, z) + .9 + r * 1.05, zz, .95 + rnd() * .3]); } };
    tribune(17, -HALV - 8.5, 17, 4); tribune(150, -HALV - 8, 30, 4); tribune(188, -HALV - 8, 26, 5); tribune(258, -HALV - 8, 26, 4); tribune(300, -HALV - 8, 22, 3); for (let x = 40; x < 126; x += 1.7) if (rnd() > .25) { const z = -HALV - 7.6 - rnd() * 2.4; folk.push([x, hoyde(x, z), z, .9 + rnd() * .35]); } }
  { const L = []; for (const [x, z, len, r] of stolper) { const y = hoyde(x, -HALV - 8); const v = helning(x); L.push(boks(len, .28, 1.7, r % 2 ? '#8a5a33' : '#7a4c2a', [x, y + .75 + r * 1.05, z], [0, 0, 0]), boks(len, 1.05, .14, '#a3342c', [x, y + .3 + r * 1.05, z + .8])); for (const q of [-1, 0, 1]) { const xx = x + q * (len / 2 - .4), b = hoyde(xx, z) - .5, t = y + .7 + r * 1.05; L.push(boks(.36, Math.max(.4, t - b), .36, '#5b3a24', [xx, (t + b) / 2, z])); } } nett(smelt(L)).frustumCulled = false; }
  const heia = ['#d8202f', '#2f8a5a', '#3f6fd8'].map((f, q) => { const l = folk.filter((_, i) => i % 3 === q && (!lite || i % 2)), h = ['#ffc42e', '#d8202f', '#f4f6ff'][q]; const g = smelt([del(new T.ConeGeometry(.52, 1.25, 9), f, [0, .62, 0]), kule(.33, '#ffcaa0', [0, 1.35, 0], 1, 1, 8), del(new T.ConeGeometry(.36, .75, 8), h, [0, 1.9, 0], 1, [-.12, 0, .1]), kule(.12, '#ffffff', [-.04, 2.28, -.04], 1, 1, 6), ...[-1, 1].flatMap(s => [ror(.1, .1, .7, f, [s * .5, 1.35, 0], [0, 0, -s * .5], 1, 6), kule(.13, '#ffcaa0', [s * .68, 1.72, 0], 1, 1, 6)])]), I = mange(g, l.length, mat, false); l.forEach(([x, y, z, s], i) => sett(I, i, x, y, z, s, 0, (rnd() - .5) * .8)); I.frustumCulled = false; return I; });
  let jubel = 0;
  const fakler = []; for (let x = 6; x < 340; x += 15) { fakler.push([x, -HALV - 2.6]); if (x < 150) fakler.push([x, HALV + 2.6]); } { const P = mange(smelt([ror(.09, .13, 2.2, '#5b3a24', [0, 1.1, 0], undefined, 1, 7), ror(.24, .13, .4, '#3a2416', [0, 2.3, 0], undefined, 1, 8)]), fakler.length); fakler.forEach(([x, z], i) => sett(P, i, x, hoyde(x, z), z, 1.15)); P.frustumCulled = false; }
  const FL = mange(smelt([del(new T.SphereGeometry(.26, 8, 6), '#ff8a2a', [0, .12, 0], [1, 1.5, 1], undefined, 2.4), del(new T.ConeGeometry(.17, .7, 7), '#ffd27a', [0, .55, 0], 1, undefined, 2.8)]), fakler.length, mat, false); FL.frustumCulled = false;
  { const I = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(vec3(1.,.5,.17)*.36*pow(max(0.,1.-d),1.8),1.);}') }), fakler.length); fakler.forEach(([x, z], i) => sett(I, i, x, hoyde(x, z) + .12, z, 5, 0, 0, helning(x))); I.frustumCulled = false; gr.add(I); }

  // --- Dommertårnet på sletta, med tre nisser og tallkortene deres ---
  const DX = (strek(300) + strek(320)) / 2, DZ_ = -HALV - 7, dy = hoyde(DX, 0) + 3.4; { const L = [boks(11, .4, 4, '#7a4c2a', [DX, dy - .2, DZ_]), boks(11.4, 1.5, .3, '#a3342c', [DX, dy + .55, DZ_ + 2]), boks(11.6, .26, .6, '#f4f8ff', [DX, dy + 1.38, DZ_ + 2]), boks(11, 5.6, .3, '#5b3622', [DX, dy + 2.6, DZ_ - 1.9]), boks(12.6, .4, 5.6, '#7a2a26', [DX, dy + 5.6, DZ_ + .2], [.1, 0, 0]), boks(12.7, .36, 5.7, '#f4f8ff', [DX, dy + 5.95, DZ_ + .2], [.1, 0, 0])];
    for (const q of [-1, 1]) for (const z of [-1.7, 1.8]) L.push(boks(.5, 9.2, .5, '#8a5a33', [DX + q * 5.3, dy + 1, DZ_ + z])); for (let i = 0; i <= 14; i++) L.push(kule(.17, ['#ff5a6a', '#ffd24a', '#6fb6ff', '#6fe0a0'][i % 4], her(DX - 5.9 + i * .84, dy + 5.2 - .2 * Math.abs(Math.sin(i * .78)), DZ_ + 2.95), 1, 2.3, 7)); nett(smelt(L)).frustumCulled = false; }
  const dommere = [-3.5, 0, 3.5].map((x, i) => { const f = k.figur(0), p = W(DX + x, dy, DZ_ + .7); f.pos.copy(p); f.mal.copy(p); f.vend = 0; f.fall = 0; f.rot.scale.setScalar(1.35); f.modus = 'ro'; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const kort = new T.Group(), plate = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: tx, color: '#e8e8e8' })), bak = new T.Mesh(del(new T.BoxGeometry(2.7, 2.7, .12), '#c9152c', [0, 0, -.08]), mat), pinne = new T.Mesh(ror(.09, .09, 2, '#8a5a33', [0, -2.1, -.08]), mat); kort.add(plate, bak, pinne); kort.position.set(p.x, p.y + 1.2, p.z + 1.45); kort.visible = false; gr.add(kort); return { f, p, cv, tx, kort, t: 1e9 }; });
  const skrivKort = (d, t) => { const c = d.cv.getContext('2d'); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#c9152c'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 170; do { s -= 6; c.font = `400 ${s}px 'Titan One',sans-serif`; } while (c.measureText(t).width > 226); c.fillText(t, 128, 138); d.tx.needsUpdate = true; };

  // --- Farkostene, flammene, sporene og flaggene ---
  const FN = 90, kjegle = g => { const I = new T.InstancedMesh(g[0], g[1], FN); I.frustumCulled = false; I.count = 0; gr.add(I); return I; }, stikk = (f, s) => new T.MeshBasicMaterial({ color: new T.Color(f).multiplyScalar(s), transparent: true, opacity: .85, depthWrite: false }), kg = (r, h) => new T.ConeGeometry(r, h, 10, 1, true).rotateZ(PI / 2).translate(-h / 2, 0, 0);
  const jet = { ild: kjegle([kg(.42, 2.4), stikk('#ff8a1e', 2.4)]), kjerne: kjegle([kg(.22, 1.5), stikk('#fff0b0', 2.6)]), skum: kjegle([kg(.5, 2), stikk('#e8f4ff', 1.1)]), luft: kjegle([kg(.4, 1.5), stikk('#8fb8ff', .7)]) };
  const SK = 22, sporG = new T.BufferGeometry(), sp = new Float32Array(N * (SK + 1) * 6), sf = new Float32Array(N * (SK + 1) * 8), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < SK; j++) { const a = (i * (SK + 1) + j) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  sporG.setIndex(ix); sporG.setAttribute('position', new T.BufferAttribute(sp, 3)); sporG.setAttribute('color', new T.BufferAttribute(sf, 4)); const hale = new T.Mesh(sporG, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); hale.frustumCulled = false; hale.visible = false; gr.add(hale);
  const stang = mange(smelt([ror(.09, .11, 4.2, '#f4f6ff', [0, 2.1, 0], undefined, 1, 8), kule(.2, '#ffc93c', [0, 4.25, 0], 1, 1, 8)]), N), duk = mange(del(new T.BoxGeometry(1.9, 1.15, .07, 4, 1, 1).translate(1, 3.5, 0), '#ffffff'), N); stang.frustumCulled = duk.frustumCulled = false; stang.count = duk.count = 0;

  let m = null, t0 = 0, runde = -1, slutt = false, skudd = 0, sett_ = 0, vist = {}, DT = 0; const A = V3(0, 0, 0), B = V3(0, 0, 0), E = V3(0, 0, 0), sq = [0, 0, 0], sq2 = [0, 0, 0], kamera = sc.children.find(o => o.isCamera);

  // --- Verkstedet står for seg selv på jordet bak kameraet, så ingen ser det når det hoppes ---
  const HX = X0 + 60, HZ = Z0 + 270; { const g = new T.PlaneGeometry(220, 120, 60, 34).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, glatt((Math.hypot(x, z * 1.3) - 24) / 40) * (3 + 2.5 * Math.sin(x * .13 + z * .1)) * (z < 6 ? 1 : 0)); } g.computeVertexNormals(); g.translate(HX, -.02, HZ - 10); nett(g, k.lys(new T.MeshStandardMaterial({ color: '#cbd7f6', roughness: .92, emissive: '#1b2a63', emissiveIntensity: .32 }), .25), false); }
  { const l = []; for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; l.push([s * (24 + rnd() * 46), -12 - rnd() * 34, 1.1 + rnd() * .9]); } const I = mange(D.gran1, l.length, mat, false); l.forEach(([x, z, s], i) => { O.position.set(HX + x, 0, HZ + z); O.rotation.set(0, i, 0); O.scale.setScalar(s); O.updateMatrix(); I.setMatrixAt(i, O.matrix); }); I.computeBoundingSphere(); }
  const H = lagHylle(k, S, R, { x: HX, y: 0, z: HZ }), Tg = H.tegner, rigger = H.Q, lapp = (id, linjer, gull, p, stor = N <= 8 ? .043 : N <= 14 ? .034 : .026, viktig = 0) => { const b = H.lapp(id, linjer, gull); b.p.copy(p); b.stor = stor; b.viktig = viktig; b.fast = 0; b.vis = true; };
  for (const q of rigger.values()) { Object.assign(q, { gjort: new Set(), paa: new Set(), dx: 0, dy_: 0, z: bane(q.i) }); q.g.dunk = l => { if (Math.random() < .5) k.sprut(l.p, 3, { farger: ['#ffffff', '#dbe8ff'], fart: 2, opp: 2, liv: .6, tyngde: 9, str: .3, glod: 1.05 }); }; }

  const nullstill = q => { q.gjort = new Set(); q.paa = new Set(); q.g.hel(); q.b = null; q.landet = 0; q.dx = q.dy_ = 0; q.g.rot = 0; q.g.s = 1; };
  const taDel = (q, i, vx, vy, kraft, stille) => { const d = q.g.deler[i]; q.paa.delete(i); if (!d) return null; if (stille) { d.borte = true; return null; } return q.g.mist(i, vx, vy, kraft); };
  // Alt som skjer med en farkost fram til sekund u. Er siden lastet på nytt, hoppes det gamle over uten bråk.
  function hendelser(q, u) {
    const b = q.b; for (const h of b.hend) { if (h[0] > u) break; const [t, ty, i, x] = h, n = ty + (i ?? '') + (ty === 'bakke' ? t : ''); if (q.gjort.has(n)) continue; q.gjort.add(n); const gml = u - t > .45, P = A.set(q.g.x, q.g.y, q.g.z).clone();
      if (ty === 'tenn') { q.paa.add(i); if (!gml) { const p = q.g.dyse(i); if (p) k.sprut(p, 7, { farger: DELER[q.g.deler[i]?.id]?.skum ? ['#ffffff', '#cfe6ff'] : ['#ffc928', '#ff6a1e', '#fff2c0'], fart: 3, opp: 1, liv: .6, str: .35, glod: 1.8 }); } } else if (ty === 'slukk') q.paa.delete(i);
      else if (ty === 'av') taDel(q, i, q.vx, q.vy, 5, gml); else if (ty === 'smell') { const p = taDel(q, i, q.vx, q.vy, 9, gml); if (p) { k.sprut(p, 70, { farger: ['#ffc928', '#ff5a1e', '#fff2c0', '#ff7ad9'], fart: 11, opp: 3, liv: 1.1, str: .5, glod: 2.6 }); k.sprut(p, 22, { farger: ['#5b5364', '#8d86a0'], fart: 3, opp: 2, liv: 1.6, tyngde: -.4, str: 1.2, glod: 1 }); k.rist(.7); q.g.ryst = 1; } }
      else if (ty === 'sekk') { const p = q.g.deler[i]; if (!gml && p) { const s = q.g.sted(p); k.sprut(q.g.verden(s[0], s[1], .5), 40, { farger: [['#ffc928', '#ff5a1e'], ['#ff7ad9', '#7fc0ff', '#fff'], ['#ffffff', '#e0d0ff'], ['#2a2230', '#5b5364']][x] || ['#fff'], fart: 6, opp: 4, liv: 1.1, str: .4, glod: x === 3 ? 1 : 2 }); } if (x === 0) q.paa.add(i); }
      else if (ty === 'hopp') { if (!gml) { k.sprut(P.clone().add(V3(0, -1.8, 0)), 14, { farger: ['#ffffff', '#dbe8ff'], fart: 4, opp: 2, liv: .8, str: .4, glod: 1.05 }); if (k.tid - skudd > .25) { skudd = k.tid; k.slag(.5); } } }
      else if (ty === 'bakke') { const gx = x, y = Y0 + hoyde(gx, 0); if (!gml) { k.sprut(V3(X0 + gx, y + .2, q.g.z), Math.min(46, 6 + i * 2), { farger: ['#ffffff', '#dbe8ff'], fart: 2.5 + i * .22, opp: 2 + i * .2, liv: 1.1, tyngde: 11, str: .4, glod: 1.05, spre: 1.4 }); if (i > 9) k.rist(Math.min(.6, i * .025)); q.g.ryst = Math.max(q.g.ryst, .6); } } }
    if (b.land > 0 && u >= b.land && !q.landet) { q.landet = k.tid - (u - b.land); q.xl = sted(b, b.land, sq)[0]; jubel = Math.max(jubel, 1); }
  }

  // --- Kameraet i hoppet ---
  let ks = '', ksT = 0; const ta = (navn, p, l, fov, treg) => { const ny = ks !== navn; if (ny) { ks = navn; ksT = k.tid; } if (ny) k.fokus(null); const P = [X0 + p[0], Y0 + p[1], Z0 + p[2]], L = [X0 + l[0], Y0 + l[1], Z0 + l[2]]; if (ny) H.klipp(P, L, fov); else H.sikt(P, L, fov, DT, treg); };
  function filmHopp(u, L) {
    const alle = L.filter(q => q.b), oppe = alle.filter(q => !q.landet && u < ferdig(q.b)), hoppet = alle.filter(q => q.b.hopp > 0 && u >= q.b.hopp), forst = Math.min(...alle.map(q => q.b.hopp > 0 ? q.b.hopp : 9)), [tx, ty] = TOPP; skygge(34);
    if (!alle.length) return; if (u < forst - .5) return ta('ned', [tx - 11.4 + u * 4, ty + 9.8 - u * 1.5, 1.5], [6 + u * 3, -1.5 - u * 4, 0], 50, 5);
    if (u < forst + .75) { const w = (u - forst + .5) / 1.35; return ta('kant', [9 - w, 6 + w * 1.5, HALV + 13 - 3 * Math.sin(w * PI)], [-7 + w * 12, 3 + w * .5, 0], 46 - 9 * Math.sin(w * PI), 7); }
    const iLufta = oppe.filter(q => hoppet.includes(q)), leder = iLufta.reduce((a, q) => !a || q.px > a.px ? q : a, null), sist = alle.filter(q => q.landet).reduce((a, q) => !a || q.landet > a.landet ? q : a, null);
    if (vist.q && vist.q.landet && k.tid - vist.q.landet < 1.1) return folg([vist.q], vist.q, 'folg' + sett_, true); // bli med på landingen
    if (leder) { if (vist.q !== leder) { if (vist.q && (vist.q.landet && Math.abs(vist.q.px - leder.px) > 26)) sett_++; vist.q = leder; } return folg(iLufta.filter(q => leder.px - q.px < 30), leder, 'folg' + sett_); }
    if (oppe.length) return ta('kant2', [10, 7, HALV + 16], [-4, 2, 0], 42, 3); // de siste er fortsatt i tilløpet
    const l = alle.filter(q => q.landet).sort((a, b) => b.b.meter - a.b.meter); if (!l.length) return; const t = l[0], n = l.filter(q => t.xl - q.xl < 36), mi = Math.min(...n.map(q => q.xl)), x = (t.xl + mi) / 2, d = 15 + (t.xl - mi) * .55, y = bakke(x); ta('flagg', [x + d * .25 + (k.tid - ksT) * .5, y + d * .42 + 3, HALV + d], [x, y + 2, 0], 42, 2.2);
  }
  function folg(l, leder, navn, ned) {
    let a = 1e9, z = 0; for (const q of l) { a = Math.min(a, q.px); z += q.z; } z /= l.length; const x = leder.px, y = leder.py, bred = Math.min(28, x - a), h = Math.max(0, y - bakke(x)), d = (ned ? 15 : 13) + bred * .5 + Math.min(19, h * .42) + (l.length > 1 ? 2 : 0), mx = x - bred * .4, my = y - Math.min(h * .45, 12) - bred * .06;
    const cx = mx + d * .4 + Math.min(4, leder.vx * .06), cz = z * .6 + d * .92 + 2; ta(navn, [cx, Math.max(my + d * .34 + 1, hoyde(cx, cz) + 2.5), cz], [mx + 1.8, my, z * .75], ned ? 41 : 45, 9); k.fokus(A.set(leder.g.x, leder.g.y, leder.g.z).clone(), { bredde: d * .7 });
  }

  const LYS = { himmel: .56, mane: 1.3, front: .7, varm: 60, kant: 2.2, varmPos: null, varmFarge: null }, lys = H.lys, Q = new T.Quaternion(), S3 = V3(1, 1, 1), M4 = new T.Matrix4(), ZA = V3(0, 0, 1);
  const haugP = W(SLETTE, bakke(SLETTE), -3), HAUGH = () => haug ? 3.25 : .1; let haug = null; // modellene kan komme etter at scenen er laget, så haugen settes fram først når den trengs
  return {
    lys, spor() { k.liste().forEach(a => { a.visSkilt = false; a.sk.fall = 0; }); if (!m) H.apne(); },
    ramme(n) {
      const f0 = m?.f; m = n; const hylle = n.f === 'intro' || n.f === 'bygg'; if (!hylle && H.apen) lukk(); H.ramme(n); if (hylle && !H.apen) { for (const q of rigger.values()) nullstill(q); ks = ''; H.apne(); }
      if (n.r !== runde && !hylle) { runde = n.r; for (const q of rigger.values()) nullstill(q); }
      if (n.f === 'fly') { const d = k.tid - n.ft / 1000; if (f0 !== 'fly') { t0 = d; vist = {}; if (n.ft < 900) { k.rist(.8); k.slag(.8); } } else t0 += (d - t0) * (Math.abs(d - t0) > .4 ? 1 : .08); }
    },
    fasit(S, skifte) {
      slutt = true; if (H.apen) lukk(); Object.assign(lys, LYS, { varm: 120 }); hale.visible = false; stang.count = duk.count = 0; const re = S.fasit.rekke; if (!haug && D.skrot_haug) { haug = nett(D.skrot_haug); haug.position.copy(haugP); } ks = '';
      for (const q of rigger.values()) { nullstill(q); q.fas = re.findIndex(r => r[0] === q.p); q.m = q.fas < 0 ? 0 : Math.max(...re[q.fas].slice(1).map(x => x ?? 0)); q.fasT = k.tid + (q.fas ? .25 + Math.min(1.2, q.fas * .09) : 0); q.a.visSkilt = false; if (!q.fas) q.g.sett(S.fasit.c[q.p] || '', { straks: true }); }
      k.konfetti(haugP.clone().add(V3(0, 6, 2)), 220); k.fest(1); jubel = 9;
      const b = Math.max(0, ...(re[0] || []).slice(1).map(x => x ?? 0)), K = b >= 240 ? ['20', '20', '21'] : b >= 140 ? ['19', '20', 'Oi!'] : ['12', '20', 'Au!']; dommere.forEach((d, i) => { skrivKort(d, K[i]); d.t = k.tid + 1.1 + i * .45; });
    },
    steg(dt, tid) {
      DT = dt; if (H.apen) dommere.forEach(d => { d.f.rot.visible = false; }); lysG.position.y = H.apen ? 0 : k.bilde.l.y; H.start(dt); if (H.apen) { H.steg(dt, tid); H.slutt(dt); return; }
      jubel = Math.max(0, jubel - dt * .5);
      heia.forEach((I, i) => { I.position.y = Math.abs(Math.sin(tid * (5 + i * .7) + i * 2)) * (.1 + Math.min(1, jubel) * .55); }); fakler.forEach(([x, z], i) => sett(FL, i, x, hoyde(x, z) + 2.75, z, [1, .85 + .3 * Math.sin(tid * 11 + i * 1.9) + .15 * Math.sin(tid * 23 + i), 1], 0, 0, Math.sin(tid * 7 + i) * .12)); FL.instanceMatrix.needsUpdate = true;
      dommere.forEach((d, i) => { const w = klem((tid - d.t) / .4); if (w > 0) { d.kort.visible = true; d.kort.position.y = d.p.y + 1.2 + 3 * k.sprett(w); d.kort.rotation.z = Math.sin(tid * 3 + i) * .06; d.f.modus = 'jubel'; } else d.f.modus = jubel > .4 ? 'jubel' : 'ro'; d.f.rot.visible = Math.abs(k.bilde.p.x - d.p.x) < 95 && !H.apen; if (d.f.rot.visible) d.f.steg(tid, dt); });
      for (const j of Object.values(jet)) j.count = 0;
      const L = [...rigger.values()].filter(q => k.spillere.has(q.p)), n = L.length; if (slutt) { fasitSteg(dt, tid, L); H.slutt(dt); return; } if (!m) { H.slutt(dt); return; }
      if (m.fr) regnTurer(G, m, turen, meter);
      const u = m.f === 'fly' ? tid - t0 : 0, Q_ = []; L.forEach(q => {
        const { a, g } = q, c = m.c[q.p]; a.skjul = c == null; g.vis = c != null; if (c == null) return; Q_.push(q); a.sk.modus = 'ro';
        const tu = G.turer[q.p]; if (tu && (m.f === 'vis' ? tu.r === m.r : tu.n.startsWith(c + '|')) && tu.b !== q.b) { if (q.b && u > 0) { const [x1, y1] = sted(q.b, u, sq); const [x2, y2] = sted(tu.b, u, sq2); q.dx += x1 - x2; q.dy_ += y1 - y2; } q.b = tu.b; if (q.landet && u < q.b.land) q.landet = 0; }
        const z = Z0 + q.z; if (!q.b) { g.x = X0 + BANE.x; g.y = Y0 + BANE.y; g.z = z; g.rot = BANE.rot; g.steg(dt, Tg); return; }
        const b = q.b, sl = ferdig(b), uu = m.f === 'vis' ? sl : Math.min(u, sl); sted(b, Math.max(0, uu), sq); sted(b, Math.max(0, uu - .05), sq2); q.vx = (sq[0] - sq2[0]) * 20; q.vy = (sq[1] - sq2[1]) * 20; q.dx = mot(q.dx, 0, dt, 9); q.dy_ = mot(q.dy_, 0, dt, 9); q.px = sq[0] + q.dx; q.py = sq[1] + q.dy_; g.x = X0 + q.px; g.y = Y0 + q.py; g.z = z; g.rot = sq[2]; { const v = m.f === 'fly' ? klem((q.py - bakke(q.px) - 4) / 8) * klem(q.px / 6) : 0; g.s = 1 + .45 * v; } // litt større i lufta, så de kan ses fra sofaen
        if (m.f === 'klar') { g.ryst = Math.max(g.ryst, m.om < 1500 ? .7 : .15); a.sk.modus = m.om < 1500 ? 'skrem' : 'jubel'; } else if (m.f === 'fly') { hendelser(q, u); a.sk.modus = q.landet ? staar(b) ? 'jubel' : tid - q.landet < 2.4 ? 'skrem' : 'svart' : 'skrem'; if (q.landet && u < sl && q.vx > 4 && Math.random() < dt * 26) k.sprut(A.set(g.x - 1, Y0 + bakke(q.px) + .3, z), 2, { farger: ['#ffffff', '#dbe8ff'], fart: 2.4, opp: 2.4, liv: .8, tyngde: 9, str: .42, glod: 1.05 }); } else { a.sk.modus = 'jubel'; hendelser(q, sl); }
        if (m.f === 'fly') for (const j of q.paa) flamme(q, j, tid, dt);
        g.steg(dt, Tg, { bakke: (x, zz) => Y0 + hoyde(x - X0, zz - Z0) });
        // lappen: navnet i lufta, og meterne ved flagget etterpå
        if (q.landet) lapp(q.p, [`${a.p.navn} ${b.meter} m`], false, W(q.xl, hoyde(q.xl, 0) + 4.6, q.z)); else if (n <= 14 && (m.f === 'klar' || u < 1 || u > b.hopp)) lapp(q.p, [a.p.navn], false, E.set(g.x, g.y + 2.2 * g.s, z));
        if (m.f === 'fly' && q.landet && tid - q.landet < 1.9 && staar(b)) lapp('s' + q.p, ['STÅENDE!'], true, E.set(g.x, g.y + 2.8, z), .06, 2);
      });
      for (const j of Object.values(jet)) { j.visible = j.count > 0; j.instanceMatrix.needsUpdate = true; }
      flagg(Q_); haler(Q_, u); regissor(u, Q_); H.slutt(dt);
    },
    rydd() { sc.add(...lamper, ...mal); if (sol) { ['left', 'right', 'top', 'bottom'].forEach((n, i) => { sol.shadow.camera[n] = kasse[i]; }); sol.shadow.camera.updateProjectionMatrix(); } H.rydd(); vis(); },
  };
  function lukk() { H.lukk(); Object.assign(lys, LYS); for (const q of rigger.values()) { q.g.z = Z0 + q.z; q.g.s = 1; q.g.helling = 0; } ks = ''; }
  function regissor(u, L) {
    const [tx, ty] = TOPP; if (m.f === 'klar') { skygge(26); const e = 3.4 - m.om / 1000; return m.om > 1750 ? ta('start', [tx + 15 - e * 1.6, ty + 3 + e * .5, HALV * .55 + 8], [tx + .4, ty + .9, -.8], 44, 3) : ta('ned', [tx - 13.2 + (e - 1.65) * 1.05, ty + 10.4 - (e - 1.65) * .35, 1.5], [6, -1.5, 0], 50, 5); }
    if (m.f === 'fly') return filmHopp(u, L);
    const t = L.filter(q => q.landet).sort((a, b) => b.b.meter - a.b.meter)[0]; if (t) { const nar = Math.abs(t.px - t.xl) < 13, x = nar ? (t.px + t.xl) / 2 : t.px, y = bakke(x), d = 12 + (nar ? Math.abs(t.px - t.xl) * .6 : 0); ta('vis', [x + d * .55, y + d * .42, t.z + d], [x + d * .3, y + 2, t.z], 40, 1.6); }
  }
  function flagg(L) { let i = 0; for (const q of L) { if (!q.landet ) continue; const w = k.sprett(klem((k.tid - q.landet) / .5)), y = hoyde(q.xl, 0); sett(stang, i, q.xl, y, q.z, [1, w, 1]); sett(duk, i, q.xl, y, q.z, [w, w, w], 0, Math.sin(k.tid * 3 + i) * .18); duk.setColorAt(i, q.f); i++; } stang.count = duk.count = i; stang.instanceMatrix.needsUpdate = duk.instanceMatrix.needsUpdate = true; if (duk.instanceColor) duk.instanceColor.needsUpdate = true; }
  function flamme(q, i, tid, dt) {
    const d = q.g.deler[i]; if (!d || d.borte) return; const e = DELER[d.id], p = q.g.dyse(i, A), type = e.skum ? 'skum' : ['fyrverkeri', 'sekk'].includes(d.id) ? 'ild' : 'luft'; if (!p) return; const s = (.75 + .5 * Math.random()) * (type === 'luft' ? .8 : .7 + Math.min(1, (e.F || 500) / 500) * .5), puls = e.puls ? .4 + .8 * Math.abs(Math.sin(tid * 9)) : 1; Q.setFromAxisAngle(ZA, q.g.rot); const legg = (I, l) => { if (I.count < FN) I.setMatrixAt(I.count++, M4.compose(p, Q, S3.set(s * l * puls, s, s))); }; legg(jet[type], 1); if (type === 'ild') legg(jet.kjerne, 1);
    if (Math.random() < dt * (type === 'luft' ? 7 : 26) * Math.min(1, 9 / N)) k.sprut(p, 2, type === 'ild' ? { farger: ['#ffc928', '#ff6a1e', '#fff2c0'], fart: 2, opp: 0, liv: .8, tyngde: 1, str: .42, glod: 2.2 } : type === 'skum' ? { farger: ['#ffffff', '#d5ecff'], fart: 1.8, opp: 0, liv: 1.3, tyngde: 3, str: .55, glod: 1.05 } : { farger: ['#b9d2ff'], fart: 1, opp: 0, liv: .5, tyngde: 0, str: .4, glod: .8 });
  }
  function haler(L, u) {
    hale.visible = m.f === 'fly'; if (!hale.visible) return; sf.fill(0); for (const q of L) { if (!q.b || q.b.hopp < 0) continue; const c = q.f, slutt_ = q.b.land > 0 ? Math.min(u, q.b.land) : u, etter = klem(1 - (u - slutt_) * .8), st = q.b.hopp; if (u < st || !etter) continue; for (let j = 0; j <= SK; j++) { const o = (q.i * (SK + 1) + j) * 2, t = Math.max(st, slutt_ - j * .05); sted(q.b, t, sq); sted(q.b, t + .04, sq2); A.set(X0 + sq[0], Y0 + sq[1], Z0 + q.z); B.set(sq2[0] - sq[0], sq2[1] - sq[1], 0); E.copy(kamera.position).sub(A).cross(B).normalize().multiplyScalar(.5 * (1 - j / SK)); sp.set([A.x + E.x, A.y + E.y, A.z + E.z, A.x - E.x, A.y - E.y, A.z - E.z], o * 3); const al = .5 * (1 - j / SK) * etter; sf.set([c.r, c.g, c.b, al, c.r, c.g, c.b, al], o * 4); } } sporG.attributes.position.needsUpdate = sporG.attributes.color.needsUpdate = true;
  }
  function fasitSteg(dt, tid, L) {
    ta('fasit', [SLETTE + 8 - Math.min(1, (tid - (rigger.values().next().value?.fasT || tid)) / 8) * 2, 7.4, 22.5].map((v, i) => i === 1 ? v - Y0 : v), [SLETTE + 5.6, 3.7 - Y0, -3], 40, 1.2); const n = L.length;
    for (const q of L) { const { a, g } = q; if (q.fas < 0) { a.skjul = true; continue; } const w = klem((tid - q.fasT) / .7), i = q.fas, fall = (1 - w * w) * 7; a.skjul = w <= 0; a.skala = i ? i < 3 ? 1.35 : n > 14 ? .9 : 1.1 : 1.7;
      if (!i) { a.sk.pos.set(haugP.x, HAUGH() + fall, haugP.z + .2); g.a = null; g.x = haugP.x - 7.2; g.s = 1.25; g.y = 4 + Math.sin(tid * 2) * .15; g.z = haugP.z + 2.5; g.rot = .16 + Math.sin(tid * 1.4) * .05; g.steg(dt, Tg); if (w >= 1 && Math.random() < dt * 1.2) k.konfetti(V3(haugP.x + (Math.random() - .5) * 14, 7, haugP.z + 2), 50); }
      else { const per = n > 14 ? 13 : 8, j = i - 1, rad = Math.floor(j / per), her_ = Math.min(per, n - 1 - rad * per), dx = n > 14 ? 1.9 : 2.7; a.sk.pos.set(X0 + SLETTE + (n > 9 ? 6.5 : 7.5) + (j % per - (her_ - 1) / 2) * dx + (rad % 2) * dx / 2, fall, Z0 + 5.2 + rad * 1.9); }
      a.sk.mal.copy(a.sk.pos); a.sk.vend = 0; a.sk.rot.rotation.set(0, 0, 0); a.sk.modus = i < 3 ? 'jubel' : 'dans'; if (w > .6) lapp(q.p, [i < 3 ? `${i + 1}. ${a.p.navn} ${q.m} m` : `${a.p.navn} ${q.m} m`], !i, E.set(a.sk.pos.x, a.sk.pos.y + 2.3 * a.skala, a.sk.pos.z), i ? n > 14 ? .026 : .04 : .06, i ? 0 : 3); }
  }
};
