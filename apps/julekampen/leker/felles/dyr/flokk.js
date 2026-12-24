// Kjæledyrene i 3D. Hele flokken tegnes med én InstancedMesh per del, så 24 dyr koster like lite som 4.
//   const F = lagFlokk(k, { maks: 24 });                                 én gang når scenen bygges
//   const d = F.ny(nr, { x, y, z, vend, str, farge: '#e0322f' });        nr fra dyr.js, farge på halsbåndet (utelat den for å slippe halsbånd), sp: 1 gir et spøkelse
//   d.til(x, z, fart, saa); d.se(punkt); d.modus = 'sitt'; d.gjor('bitt'); d.gjor('tiss', { til: V3 eller et annet dyr });
//   F.steg(dt, tid);                                                     hvert bilde, etter at du har flyttet på dyrene
// Dyret ser langs +x når vend er 0, og mot kameraet (+z) når vend er MOT_KAMERA.
// modus: 'staa' 'sitt' 'ligg' 'sov' 'vakt' (brystet fram, ser seg om) 'stolt' (snuta i været) 'trist' 'glad' (logrer og hopper).
// gjor: 'bitt' 'tiss' 'rist' (rister av seg vann) 'hopp' 'sjokk' 'fall' (rulles over på ryggen) 'spis' 'brol' 'snus'. Ferdig: d.akt er null, og saa() kalles.
// d.vis: tving gangen til å gå i denne farten uten at dyret flytter seg. d.blikk: et dyr eller punkt det ser på. d.nikk og d.vri: ekstra vinkel på hodet. d.klem = 1: klemmes sammen og spretter ut.
// d.fin: -1 skitten og med fluer, 0 vanlig, 1 nystelt og glitrende. d.vaat: 0-1. d.stil = 'catwalk' gir modellgange. d.feste: et Object3D dyret sitter fast i (x, y, z er da inni det).
import { DYR } from './dyr.js';
import { MAAL } from './maal.js';
import { spokStoff } from './spok.js';
const { sin, cos, abs, min, max, PI } = Math, TAU = PI * 2, klem = (x, a = 0, b = 1) => min(b, max(a, x)), glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); }, bue = u => sin(klem(u) * PI);
export const MOT_KAMERA = -PI / 2;
const VARER = { bitt: .95, tiss: 2, rist: 1.1, hopp: .6, sjokk: .8, fall: 1.7, spis: 2.4, brol: 1.2, snus: 1.6 };

// Enkle former så lenge modellene mangler
function reserve(k, id, d) {
  const { T, del, smelt } = k, D = DYR.find(q => q.id === id), M = MAAL[id], kule = (p, s, f = D.farge) => del(new T.SphereGeometry(1, 14, 10), f, p, s);
  if (d === 'kropp') return smelt([kule([0, (M.rygg + M.fram[1]) / 2, 0], [.68, .40, .40]), kule([.16, (M.rygg + M.fram[1]) / 2 - .08, 0], [.50, .34, .36], D.lys)]);
  if (d === 'hode') return smelt([kule([.16, .16, 0], [.36, .34, .36]), kule([.42, .04, 0], [.22, .17, .20], D.lys), kule([.62, .08, 0], [.07, .06, .08], '#171226'), kule([.42, .26, .15], [.06, .08, .06], '#171226'), kule([.42, .26, -.15], [.06, .08, .06], '#171226'), kule([.02, .50, .22], [.10, .22, .08], D.mork), kule([.02, .50, -.22], [.10, .22, .08], D.mork)]);
  if (d === 'kjeve') return kule([.16, -.04, 0], [.20, .06, .15], D.mork); if (d === 'hale') return kule([-.22, .10, 0], [.26, .09, .09], D.mork);
  if (d === 'lokk') return smelt([kule([.425, .26, .15], [.07, .09, .07]), kule([.425, .26, -.15], [.07, .09, .07])]);
  return smelt([kule([0, -.18, 0], [.11, .24, .11]), kule([.05, -(d === 'fram' ? M.fram : M.bak)[1] + .07, 0], [.15, .08, .12], D.mork)]);
}

// En dam med ujevn kant og blank flate
function damGeo(k) { const { T } = k, g = new T.CylinderGeometry(1, 1.05, .035, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = .84 + .10 * sin(a * 3 + 1) + .08 * sin(a * 5 + 2) + .05 * sin(a * 8); p.setX(i, x * r); p.setZ(i, z * r); } g.computeVertexNormals(); return k.del(g, '#f3df4e', [0, 0, 0], 1, [0, 0, 0], 1); }
export function lagFlokk(k, { maks = 26, foreldre = k.gruppe } = {}) {
  const { T, mat, mot } = k, alle = [], sett = {}, ting = []; let tid = 0, spokMat = null;
  const hent = (navn, lag) => k.deler[navn] ||= lag();
  const inst = (g, n, skygge = true, farge = false, stoff = mat) => { const m = new T.InstancedMesh(g, stoff, n); m.count = 0; m.frustumCulled = false; m.castShadow = skygge; m.receiveShadow = skygge; m.instanceMatrix.setUsage(T.DynamicDrawUsage); if (farge) { m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.instanceColor.setUsage(T.DynamicDrawUsage); } foreldre.add(m); ting.push(m); return m; };
  const settet = (d, sp = 0) => sett[d + (sp ? 100 : 0)] ||= (id => Object.fromEntries(['kropp', 'hode', 'kjeve', 'hale', 'fram', 'bak', 'lokk'].map(n => [n, inst(hent(`dyr_${id}_${n}`, () => reserve(k, id, n)), n === 'fram' || n === 'bak' ? maks * 2 : maks, !sp && n !== 'lokk' && n !== 'kjeve', true, sp ? spokMat ||= spokStoff(k) : mat)])))(DYR[d].id);
  const baand = inst(hent('dyr_halsband', () => k.del(new T.TorusGeometry(1, .16, 10, 28), '#ffffff', [0, 0, 0], 1, [0, PI / 2, 0])), maks, false, true);
  const DR = 620, draape = inst(hent('dyr_draape', () => k.del(new T.SphereGeometry(.085, 8, 6), '#fff06a', [0, 0, 0], 1, [0, 0, 0], 1.16)), DR, false), dammer = inst(hent('dyr_dam', () => damGeo(k)), 48, false);
  const fluer = inst(hent('dyr_flue', () => k.smelt([k.del(new T.SphereGeometry(.05, 7, 5), '#171226'), k.del(new T.SphereGeometry(.04, 6, 4), '#dfe8ff', [0, .05, .04], [1.2, .3, .8]), k.del(new T.SphereGeometry(.04, 6, 4), '#dfe8ff', [0, .05, -.04], [1.2, .3, .8])])), maks * 4, false);
  const eim = inst(hent('dyr_eim', () => k.del(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new T.Vector3(sin(i * 1.5) * .11, i * .11, 0))), 26, .035, 6), '#a9c94a', [0, 0, 0], 1, [0, 0, 0], 1.12)), maks * 3, false), glimt = inst(hent('dyr_glimt', () => k.del(k.stjerneGeo, '#fff3c4', [0, 0, 0], .12, [0, 0, 0], 1.7)), maks * 6, false), puff = inst(hent('dyr_puff', () => k.del(new T.IcosahedronGeometry(1, 2), '#f3ecff')), 90);
  const A = new T.Matrix4(), B = new T.Matrix4(), R = new T.Matrix4(), S = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), OPP = new T.Vector3(0, 1, 0), tint = new T.Color(), C1 = new T.Color();
  const skriv = (m, M, c) => { if (m.count >= m.instanceMatrix.count) return; const i = m.count++; M.toArray(m.instanceMatrix.array, i * 16); if (c && m.instanceColor) c.toArray(m.instanceColor.array, i * 3); };
  const ledd = (ut, fra, x, y, z, rx, ry, rz) => ut.copy(fra).multiply(R.makeRotationFromEuler(E.set(rx, ry, rz, 'YZX')).setPosition(x, y, z));
  const dammene = [], skyer = [];

  function ny(d, { x = 0, y = 0, z = 0, vend = MOT_KAMERA, str = 1, farge = null, sp = 0 } = {}) { // sp: 1 gir et spøkelse, blekt og gjennomsiktig
    const M = MAAL[DYR[d].id], f = Math.random() * 6; settet(d, sp);
    const p = { d, sp, id: DYR[d].id, x, y, z, vend, hvil: vend, str, farge: farge && new T.Color(farge), synlig: true, modus: 'staa', stil: '', fin: 0, vaat: 0, feste: null, akt: null, mal: null, fart: 0, hopp: 0, iver: 0, blikk: null, K: new T.Matrix4(), N: new T.Matrix4(), w: {}, f, fase: f, blunk: 1 + Math.random() * 4, nikk: 0, vri: 0, klem: 0,
      til(tx, tz, fart = 5, saa) { p.mal = { x: tx, z: tz, fart, saa }; return p; },
      se(q) { p.hvil = Math.atan2(-((q.z ?? 0) - p.z), (q.x ?? 0) - p.x); return p; },
      gjor(navn, o = {}) { p.akt = { navn, t: tid, varer: VARER[navn] || 1, ...o }; return p; },
      flytt(nx, ny_, nz) { p.x = nx; p.y = ny_; p.z = nz; p.mal = null; return p; },
      // Et punkt på dyret i verden: 'nese' 'topp' 'tiss' 'rygg' 'midt'
      punkt(navn, ut = new T.Vector3()) { return navn === 'nese' ? ut.set(M.nese[0], M.nese[1], 0).applyMatrix4(p.N) : navn === 'topp' ? ut.set(.1, M.topp - M.nakke[1], 0).applyMatrix4(p.N) : navn === 'tiss' ? ut.set(M.tiss[0], M.tiss[1], 0).applyMatrix4(p.K) : ut.set(0, navn === 'rygg' ? M.rygg : M.rygg * .6, 0).applyMatrix4(p.K); } };
    alle.push(p); regn(p, 0); return p;
  }
  const punktet = (q, ut) => q.punkt ? q.punkt('midt', ut) : ut.copy(q.isVector3 ? q : { x: q.x, y: q.y || 0, z: q.z });

  // Regner ut holdningen til ett dyr og legger delene i tegnelista
  function regn(p, dt) {
    const M = MAAL[p.id], G = settet(p.d, p.sp), t = tid, w = p.w, s = p.str * (M.str || 1);
    if (p.mal) { const dx = p.mal.x - p.x, dz = p.mal.z - p.z, l = Math.hypot(dx, dz), st = p.fart * dt; if (l < .06 || st >= l) { p.x = p.mal.x; p.z = p.mal.z; const f = p.mal.saa; p.mal = null; f?.(p); } else { p.fart = mot(p.fart, min(p.mal.fart, 1.2 + l * 3.2), dt, 7); const v = Math.atan2(-dz, dx); p.vend = snu(p.vend, v, dt, 11); p.x += dx / l * min(l, p.fart * dt); p.z += dz / l * min(l, p.fart * dt); } }
    else { p.fart = mot(p.fart, 0, dt, 12); p.vend = snu(p.vend, p.hvil, dt, 7); }
    for (const m of ['sitt', 'ligg', 'sov', 'vakt', 'stolt', 'trist', 'glad']) w[m] = mot(w[m] || 0, p.modus === m ? 1 : 0, dt, 8);
    const v = p.vis ?? p.fart, gaa = klem(v / 2.2), lop = klem((v - 4) / 4), cat = p.stil === 'catwalk' ? 1 : 0, u = p.fase += dt * (v * (cat ? 1.5 : 2.1) / s + (gaa > .05 ? 1.5 : 0)), a = p.akt, au = a ? (t - a.t) / a.varer : 2;
    let loft = gaa * (.05 + .10 * lop) * abs(sin(u)) + (1 - gaa) * .012 * sin(t * 2.2 + p.f), vipp = lop * .13 * cos(u), rull = cat * gaa * .10 * sin(u), nikk = -.10 * lop + (1 - gaa) * .05 * sin(t * 1.4 + p.f) + p.nikk, vri = (1 - gaa) * .22 * sin(t * .7 + p.f * 2) + p.vri, hell = cat * gaa * .08 * sin(u), gap = .04, haleV = .35 * sin(t * (3 + 5 * gaa) + p.f), haleL = 0, sy = 1, sx = 1, dreie = 0, bakover = 0, lukket = false, opp = p.hopp;
    const F = [sin(u), sin(u + PI + lop * 2.6)].map(q => q * (.62 + .42 * lop) * gaa), H = [sin(u + PI + lop * .5), sin(u + lop * -2.6)].map(q => q * (.62 + .42 * lop) * gaa), utF = [0, 0], utB = [0, 0];
    if (p.blikk) { punktet(p.blikk, va); const q = Math.atan2(-(va.z - p.z), va.x - p.x) - p.vend; vri = klem(Math.atan2(sin(q), cos(q)), -1.1, 1.1); }
    { const q = w.sitt; if (q > .01) { vipp += .62 * q; loft -= .17 * q; F[0] -= .62 * q; F[1] -= .62 * q; H[0] += .85 * q; H[1] += .85 * q; nikk -= .40 * q; haleL -= .5 * q; bakover -= .10 * q; } }
    { const q = max(w.ligg, w.sov); if (q > .01) { loft -= (M.fram[1] - .12) * q; F[0] += 1.35 * q; F[1] += 1.35 * q; H[0] -= 1.3 * q; H[1] -= 1.3 * q; nikk -= (.12 + .38 * w.sov) * q; sy += .03 * sin(t * 1.7 + p.f) * q; haleV *= 1 - .8 * q; if (w.sov > .5) { lukket = true; vri = .25; gap = .10 + .08 * sin(t * 1.7 + p.f); } } }
    { const q = w.vakt; if (q > .01) { vipp += .10 * q; nikk += .16 * q; vri += .55 * sin(t * 1.9 + p.f) * q; gap += .12 * q * (sin(t * 3 + p.f) > .2 ? 1 : .3); utF[0] += .16 * q; utF[1] += .16 * q; utB[0] += .13 * q; utB[1] += .13 * q; haleL += .55 * q; } }
    { const q = max(w.stolt, cat * .8); if (q > .01) { vipp += .09 * q; nikk += .24 * q; haleL += .7 * q; } }
    { const q = w.trist; if (q > .01) { nikk -= .62 * q; haleL -= .9 * q; haleV *= 1 - q; vri *= 1 - .6 * q; loft -= .05 * q; } }
    { const q = w.glad; if (q > .01) { const b = abs(sin(t * 6.2 + p.f)); opp += .26 * b * q; haleV += .9 * sin(t * 19) * q; haleL += .4 * q; gap += .32 * q; nikk += .12 * q; sy += (.06 - .12 * (1 - b)) * q; } }
    if (a && au >= 1) { p.akt = null; a.saa?.(p); } else if (a) {
      if (a.navn === 'bitt') { const f = glatt(0, .28, au) * (1 - glatt(.72, 1, au)), n = au * 3.2 % 1; gap = .75 * f * (au < .28 ? 1 : abs(cos(n * PI))); nikk += .25 * f * sin(au * 22); vri += .35 * f * sin(au * 26); vipp -= .10 * f; p.dytt = .55 * f; }
      else if (a.navn === 'tiss') { const f = glatt(0, .16, au) * (1 - glatt(.88, 1, au)); punktet(a.til || p, va); vb.copy(va); const lok = Math.atan2(-(va.z - p.z), va.x - p.x) - p.vend, side = sin(lok) > 0 ? 1 : 0; /* 0: høyre side (z > 0), 1: venstre */ utB[side] += 1.25 * f; H[side] += .25 * f; rull += (side ? 1 : -1) * .20 * f; nikk += .22 * f; vri = (side ? .7 : -.7) * f; haleL += 1.0 * f; lukket = au > .3 && au < .8; if (au > .16 && au < .90 && a.til) straale(p, M, vb, au, a); }
      else if (a.navn === 'rist') { const f = bue(au); rull += .42 * sin(t * 44) * f; hell += .5 * sin(t * 44 + 1) * f; haleV += 1.2 * sin(t * 44 + 2) * f; lukket = true; p.vaat = max(0, p.vaat - dt * .9); if (dt && Math.random() < .5) { p.punkt('rygg', va); k.sprut(va.clone(), 5, { farger: ['#dff2ff', '#ffffff', '#fff3a0'], fart: 5, opp: 3.4, liv: .7, tyngde: 12, str: .11, glod: 1.1 }); } }
      else if (a.navn === 'hopp') { opp += (a.hoyde || .9) * bue(au); F[0] += .5 * bue(au); F[1] += .5 * bue(au); H[0] -= .6 * bue(au); H[1] -= .6 * bue(au); vipp += .22 * cos(au * PI); }
      else if (a.navn === 'sjokk') { const f = 1 - glatt(.3, 1, au); opp += .7 * bue(au * 1.6); gap = .8 * f; sy += .22 * f * sin(au * 20); haleL += 1.3 * f; vri += .2 * sin(t * 40) * f; for (const l of [utF, utB]) { l[0] += .5 * f; l[1] += .5 * f; } }
      else if (a.navn === 'fall') { const f = glatt(0, .22, au) * (1 - glatt(.82, 1, au)); dreie = PI * .92 * f; opp += .55 * bue(au * 3); gap = .45 * f; for (const l of [F, H]) for (const i of [0, 1]) l[i] += .5 * sin(t * 13 + i * 2) * f; lukket = au > .25 && au < .6; }
      else if (a.navn === 'spis') { const f = glatt(0, .15, au) * (1 - glatt(.9, 1, au)); nikk = nikk * (1 - f) - 1.05 * f; vipp -= .10 * f; gap = .25 * f * abs(sin(t * 13)); vri *= 1 - f; haleV += .5 * sin(t * 15) * f; }
      else if (a.navn === 'brol') { const f = glatt(0, .2, au) * (1 - glatt(.75, 1, au)); nikk += .42 * f; gap = (.72 + .10 * sin(t * 38)) * f; vipp += .12 * f; sy += .05 * f; }
      else if (a.navn === 'snus') { const f = bue(au); nikk = nikk * (1 - f) - .75 * f + .10 * sin(t * 17) * f; vri += .45 * sin(t * 4) * f; }
    }
    if (a?.navn !== 'bitt') p.dytt = 0; if (p.klem) { sy *= 1 - .45 * p.klem; sx *= 1 + .28 * p.klem; p.klem = max(0, p.klem - dt * 3.4); }
    if (t > p.blunk) p.blunk = t + 1.4 + Math.random() * 4; if (p.blunk - t < .12) lukket = true;
    // Fargen: skitt gjør pelsen brun og matt, tiss og vann gjør den mørkere og gul, godt stell gjør den lysere
    tint.setRGB(1, 1, 1); if (p.fin < 0) tint.lerp(C1.setRGB(.42, .33, .24), min(.8, -p.fin * .8)); else tint.multiplyScalar(1 + .14 * p.fin); if (p.vaat > .01) tint.lerp(C1.setRGB(1, .86, .30), .55 * p.vaat);
    if (!p.synlig) return;
    // rot → kropp → hode og hale → kjeve og øyelokk, og beina fra kroppen
    A.makeRotationFromEuler(E.set(0, p.vend, 0)).setPosition(p.x, p.y + opp * s, p.z); if (p.feste) A.premultiply(p.feste.matrixWorld); A.multiply(S.makeScale(s * sx, s * sy, s * sx));
    const my = M.rygg * .55, K = p.K.copy(A).multiply(R.makeRotationFromEuler(E.set(rull + dreie, 0, vipp, 'XZY')).setPosition((p.dytt || 0) + bakover, my + loft + (dreie ? .10 * sin(dreie) : 0), 0)).multiply(S.makeTranslation(0, -my, 0));
    skriv(G.kropp, K, tint); const N = ledd(p.N, K, M.nakke[0], M.nakke[1], 0, hell, vri, nikk); skriv(G.hode, N, tint); skriv(G.kjeve, ledd(B, N, M.kjeve[0], M.kjeve[1], 0, 0, 0, -gap), tint); if (lukket) skriv(G.lokk, N, tint);
    skriv(G.hale, ledd(B, K, M.hale[0], M.hale[1], 0, 0, haleV, -haleL), tint);
    for (const i of [0, 1]) { const z = i ? -1 : 1; skriv(G.fram, ledd(B, K, M.fram[0], M.fram[1], M.fram[2] * z, -utF[i] * z, 0, F[i]), tint); skriv(G.bak, ledd(B, K, M.bak[0], M.bak[1], M.bak[2] * z, -utB[i] * z, 0, H[i]), tint); }
    if (p.farge) { const h = M.hals; ledd(B, K, h[0], h[1], 0, 0, 0, h[3]).multiply(S.makeScale(h[2], h[2], h[2])); skriv(baand, B, p.farge); }
    // Fluer og eim rundt de skitne, glimt rundt de nystelte
    if (p.fin < -.25 || p.vaat > .35) for (let i = 0; i < (p.fin < -.6 ? 4 : 2); i++) { const q = t * (2.3 + i * .5) + i * 2.1 + p.f; p.punkt('topp', va); B.makeRotationY(-q).setPosition(va.x + cos(q) * (.55 + .12 * sin(t * 5 + i)) * s, va.y + (.06 + .22 * sin(q * 1.7 + i)) * s, va.z + sin(q) * .55 * s); skriv(fluer, B.multiply(S.makeScale(1.5 * s, 1.5 * s, 1.5 * s))); }
    if (p.fin < -.45 || p.vaat > .5) for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3 + p.f) % 1, g = bue(q) * s; p.punkt('rygg', va); B.makeScale(g, g * 1.15, g).setPosition(va.x + (i - 1) * .34 * s, va.y + (.1 + q * .75) * s, va.z + .1); skriv(eim, B); }
    if (p.fin > .35) for (let i = 0; i < 1 + p.fin * 5; i++) { const q = t * .8 + i * .37 + p.f, r = Math.floor(q), g = bue(q % 1) * (.7 + p.fin * .6) * s, h = n => { const x = sin((r * 7.13 + i * 3.7 + p.f) * n) * 43758.5; return x - Math.floor(x); }; p.punkt('midt', va); B.makeRotationZ(q * 2).setPosition(va.x + (h(12.9) - .5) * 1.7 * s, va.y + (h(78.2) - .25) * 1.5 * s, va.z + (h(37.7) - .1) * .8 * s); skriv(glimt, B.multiply(S.makeScale(g, g, g))); }
  }
  const snu = (a, b, dt, f) => { const q = b - a; return a + Math.atan2(sin(q), cos(q)) * (1 - Math.exp(-dt * f)); };

  // Strålen: dråper på rekke i en bue fra dyret til målet, og en gul dam der den lander
  function straale(p, M, til, au, a) {
    p.punkt('tiss', va); if (a.punkt) vb.copy(a.punkt); else vb.copy(til); const l = va.distanceTo(vb), h = .25 + l * .20, n = min(30, 12 + l * 4 | 0), fram = klem((au - .16) / .12), slutt = klem((au - .78) / .12);
    for (let i = 0; i < n; i++) { const u = ((i / n + tid * 2.1) % 1); if (u > fram || u < slutt) continue; vc.lerpVectors(va, vb, u); vc.y += h * 4 * u * (1 - u); const y1 = (vb.y - va.y) + h * 4 * (1 - 2 * u); Q.setFromUnitVectors(OPP, C2.set(vb.x - va.x, y1, vb.z - va.z).normalize()); B.compose(vc, Q, C3.set(1 + .3 * sin(i * 3), 2.1, 1).multiplyScalar(p.str * (a.kraft || 1))); skriv(draape, B); }
    if (fram >= 1 && !a.traff) { a.traff = true; if (a.til?.punkt) a.til.vaat = 1; a.naar?.(p); } if (fram >= 1 && slutt < .5 && Math.random() < .35) k.sprut(vb.clone(), 3, { farger: ['#fff06a', '#ffe23a'], fart: 2.2, opp: 2.2, liv: .5, tyngde: 12, str: .10, glod: 1.1 });
  }
  const C2 = new T.Vector3(), C3 = new T.Vector3();

  function steg(dt, t) {
    tid = t; for (const m of ting) m.count = 0; for (const p of alle) regn(p, dt);
    for (const d of dammene) { d.g = mot(d.g, 1, dt, 2.2); skriv(dammer, B.makeScale(d.r * d.g, 1, d.r * d.g * .8).setPosition(d.x, d.y + .02, d.z)); }
    for (let i = skyer.length - 1; i >= 0; i--) { const q = skyer[i], u = (t - q.t) / q.varer; if (u >= 1) { skyer.splice(i, 1); continue; } const g = min(1, u * 8) * (1 - glatt(.8, 1, u)); for (let j = 0; j < 16; j++) { const v = j * 2.4 + t * 3, r = (.55 + .35 * sin(t * 9 + j * 5)) * q.str, z = (.42 + .2 * sin(t * 13 + j * 3)) * g * q.str; skriv(puff, B.makeScale(z, z, z).setPosition(q.x + cos(v) * r * 1.25, q.y + (.75 + .5 * sin(j * 1.7 + t * 7)) * q.str, q.z + sin(v) * r * .7)); } if (dt && Math.random() < .35) k.sprut(new T.Vector3(q.x, q.y + 1, q.z + .5), 3, { farger: ['#ffd257', '#ffffff', '#ff5a6e'], fart: 6, opp: 4, liv: .7, tyngde: 9, str: .16, glod: 1.4 }); }
    for (const m of ting) { m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
  }
  return { alle, ny, steg,
    rydd() { for (const m of ting) m.dispose(); spokMat?.dispose(); }, // kall den fra rydd() i scenen
    fjern(p) { const i = alle.indexOf(p); if (i >= 0) alle.splice(i, 1); },
    dam(x, y, z, r = .9) { if (dammene.length > 46) dammene.shift(); dammene.push({ x, y, z, r, g: 0 }); }, tork() { dammene.length = 0; },
    sky(x, y, z, varer = 1.2, str = 1) { skyer.push({ x, y, z, varer, str, t: tid }); } }; // støvskya når to dyr slåss
}
