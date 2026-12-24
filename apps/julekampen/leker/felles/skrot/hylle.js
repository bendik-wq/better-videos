// Byggefasen i 3D, felles for byggelekene: en stor julekalender av tre med ett opplyst rom per spiller, skraphaugen foran, skrot som flyr inn og smetter på plass, tyverier og navneplater.
// Brukes bare i scene.js. Fungerer for begge byggeretninger (RUTER.rakett, RUTER.hopp, RUTER.flaate).
//
//   const H = lagHylle(k, S, R, { x, y, z });      // hylla står i (x, y, z) i verden, på flatt gulv, og ser mot +z. Legg den langt unna løypa, utenfor bildet når dere flyr
//   H.Q                                            // Map pid → { p, i (nummer), a (spilleren), g (Rigg), f (T.Color), ok, glad, redd }. Samme Rigg brukes hele leken
//   H.apne(straks)                                 // klipp til hylla: hele farkoster på plass i rommene sine. Kall når m.f er 'intro' eller 'bygg' og H.apen er false
//   H.lukk()                                       // hylla er ferdig: nå styrer du q.g.x, y, z, rot, s og kaller q.g.steg(dt, H.tegner, …) selv
//   H.ramme(m)                                     // hver melding, i ALLE faser: legger tegningene inn i riggene, starter innflyging, graving og tyveri
//   steg: H.start(dt); H.apen ? H.steg(dt, tid) : dinEgen(dt, tid); H.slutt(dt);   // slutt tegner skrotet og navnene
//   H.sikt([x,y,z], [mot], fov, dt, fart) / H.klipp([x,y,z], [mot], fov)           // dempet kamera og hardt klipp. H.K er { p, l, fov } akkurat nå
//   const b = H.lapp(id, ['Navn', '123 m'], gull); b.p.set(…); b.stor = .044; b.viktig = 1; b.vis = true;   // navneskilt, sett vis hvert bilde. Dekker aldri hverandre
//   H.lys                                          // bruk den som lys i return fra scene.js, og endre den fritt når hylla er lukket
//   H.rydd()                                       // i rydd()
// Verktøy som også kan brukes alene: verktoy(k, X0, Z0) og skjulLandsby(k).
import { IDER } from './deler.js';
import { delt, FARGE } from './regi.js';
import { lagTegner, Rigg } from './rigg.js';
const PI = Math.PI;

// Små byggeklosser. Alt med x og z er målt fra (X0, Z0).
export function verktoy(k, X0 = 0, Z0 = 0) {
  const { T, V3, mat, del, smelt, klem } = k, gr = k.gruppe, O = new T.Object3D(), Mt = new T.Matrix4();
  const nett = (g, m = mat, skygge = true) => { const o = new T.Mesh(g, m); o.castShadow = skygge; o.receiveShadow = true; gr.add(o); return o; }, mange = (g, n, m = mat, skygge = true) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = skygge; o.receiveShadow = true; gr.add(o); return o; };
  const sett = (I, i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) => { O.position.set(X0 + x, y, Z0 + z); O.rotation.set(rx, ry, rz); typeof s === 'number' ? O.scale.setScalar(s) : O.scale.set(...s); O.updateMatrix(); I.setMatrixAt(i, O.matrix); };
  const boksGeo = (w, h, d, r = .06) => { r = Math.min(r, w / 3, h / 3, d / 3); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, r - d / 2); }; // kasse med avrundede kanter
  const boks = (w, h, d, f, p = [0, 0, 0], rot, glod, r) => del(boksGeo(w, h, d, r), f, p, 1, rot, glod), kule = (r, f, p, s = 1, glod, n = 12) => del(new T.SphereGeometry(r, n, Math.ceil(n * .7)), f, p, s, undefined, glod), ror = (r1, r2, h, f, p, rot, glod, n = 12) => del(new T.CylinderGeometry(r1, r2, h, n), f, p, 1, rot, glod);
  const flytt = (l, x, y, z, ry = 0, s = 1) => (Array.isArray(l) ? smelt(l) : l).applyMatrix4(new T.Matrix4().compose(V3(X0 + x, y, Z0 + z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V3(s, s, s)));
  let siffer = null; const TEGN = '0123456789m'; // tall av tre og gull: ett tegnekall per siffer. tall('300 m', matrise, størrelse), nulltall() tømmer
  const hentSiffer = () => siffer ||= k.skrift(TEGN).children.map(o => { const I = new T.InstancedMesh(o.geometry, o.material, 120); I.count = 0; I.castShadow = true; I.frustumCulled = false; gr.add(I); return I; }), nr = c => TEGN.indexOf(c), nulltall = () => siffer?.forEach(I => { I.count = 0; });
  const tall = (t, M, s = 1) => { hentSiffer(); t = String(t); const b = c => c === ' ' ? .3 : siffer[nr(c)].geometry.userData.b * 1.02; let x = -[...t].reduce((a, c) => a + b(c), 0) / 2 * s; for (const c of t) { if (c !== ' ') { const I = siffer[nr(c)]; if (I.count < 120) { I.setMatrixAt(I.count++, Mt.makeTranslation(x, -.36 * s, 0).scale(V3(s, s, s)).premultiply(M)); I.instanceMatrix.needsUpdate = true; } } x += b(c) * s; } };
  return { O, nett, mange, sett, boks, kule, ror, flytt, tall, nulltall, glatt: u => { u = klem(u); return u * u * (3 - 2 * u); } };
}
// Skjuler landsbyen (himmel, stjerner og fjell står igjen). Gir en funksjon som setter alt tilbake: kall den i rydd().
export function skjulLandsby(k, { taake } = {}) {
  const sc = k.gruppe.parent, F = [0, 1, 2, 3, 4, 5].map(i => k.deler['fjell' + i]).filter(Boolean), fjell = sc.children.filter(o => o.isMesh && F.includes(o.geometry)), for_ = sc.fog.density; if (taake) sc.fog.density = taake;
  const gjemt = sc.children.filter(o => o !== k.gruppe && o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh && o.geometry !== k.deler.mynt || (o.isMesh && !fjell.includes(o) && (o.material === k.mat || o.material.emissiveMap)))); gjemt.forEach(o => { o.visible = false; });
  const til = () => { gjemt.forEach(o => { o.visible = true; }); fjell.forEach(o => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.updateMatrixWorld(); }); sc.fog.density = for_; };
  // fjellrekke(x, z, n): stiller fjellene på rekke mot -z i stedet for i ring rundt landsbyen, med x som venstre ende og z som avstanden til midten av fjellene
  til.fjellrekke = (x, z, dx = 172) => fjell.forEach((o, i) => { o.geometry.computeBoundingSphere(); const c = o.geometry.boundingSphere.center, a = c.x - 45, v = Math.atan2(a, -c.z), r = Math.hypot(a, c.z), m = k.V3(45, 0, 0).applyAxisAngle(k.V3(0, 1, 0), v); o.rotation.y = v; o.position.set(x + i * dx - m.x, 0, z + r - m.z); o.updateMatrixWorld(); });
  return til;
}

export function lagHylle(k, S, R, { x: HX = 0, y: HY = 0, z: HZ = 0, figS = .8, regi = delt(S).regi } = {}) {
  const { T, V3, klem, mot, mat, del, smelt, deler: D } = k, gr = k.gruppe, pids = S.spillere.map(p => p.pid), N = Math.max(1, pids.length), W = verktoy(k, HX, HZ), { glatt } = W, O = new T.Object3D(), C = new T.Color(), V = (x, y, z) => V3(HX + x, HY + y, HZ + z), navn = p => k.spillere.get(p)?.p.navn || '', RX = R.kj[0] + .5, RY = R.kj[1] + 1;
  let m = null, t0 = -1, apen = false, kam = gr.parent.children.find(o => o.isCamera) || null, haugRist = 0, skrap = [], tatt = 0;
  const tegner = lagTegner(k, Math.max(60, N * 5)), lys = { himmel: .5, mane: 1.7, front: .6, varm: 90, kant: 2.1, varmFarge: '#ffbe72', varmPos: [0, 0, 0] };

  if (!D.skrot_haug) { const l = Object.keys(D).filter(n => n.startsWith('skrot_haug')).map(n => D[n].clone()); if (l.length) D.skrot_haug = smelt(l); } // en modell med to stoffer kommer i to biter

  // --- Rommene: så store farkoster som mulig, uansett hvor mange som er med ---
  const VB = 27, VH = 12.7, Y0 = 2.15, PH = N <= 6 ? 1.2 : N <= 12 ? .98 : N <= 24 ? .72 : .54, HODE = R.fram === 'opp' ? .2 : .35; let best = 0, KOL = 1, RAD = 1;
  for (let c = 1; c <= N; c++) { const r = Math.ceil(N / c), s = Math.min((VB / c - .5) / (R.B + .2), (VH / r - PH - .4) / (R.H + HODE), 1.9) * (1 - .015 * (c * r - N)); if (s > best + .001) { best = s; KOL = c; RAD = r; } }
  const HW = Math.min(VB, KOL * R.B * 2.4), BW = HW / KOL, BH = VH / RAD, KANT = BW > 4 ? .34 : .24, RB = BW - KANT, RH = BH - PH - .2, S0 = Math.min((RB - .3) / (R.B + .2), (RH - .25) / (R.H + HODE)), Z1 = 1.15;
  const plass = i => [(i % KOL - (KOL - 1) / 2) * BW, Y0 + VH - (Math.floor(i / KOL) + 1) * BH + PH + RH / 2 + .1], rom = pids.map((_, i) => plass(i)); // tomme rom til slutt i siste rad får stå tomme
  { const G = [], RD = '#a3342c', TRE = '#7b4b2a', DYP = 2.7, z0 = Z1 - DYP, zm = (z0 + Z1) / 2, FV = [['#20507e', '#12294e'], ['#2a6a58', '#143a3a'], ['#74355c', '#3a1a40'], ['#7a4a26', '#40240f'], ['#4a4390', '#25204f']];
    for (let i = 0; i < KOL * RAD; i++) { const [x, y] = plass(i), q = del(new T.PlaneGeometry(RB, RH, 10, 10), '#ffffff', [HX + x, HY + y, HZ + z0 + .08]), c = q.attributes.color, p = q.attributes.position, [a, b] = FV[(i + Math.floor(i / KOL)) % 5], A = new T.Color(a), M = new T.Color(b); for (let j = 0; j < c.count; j++) { const dx = (p.getX(j) - HX - x) / RB * 2, dy = (p.getY(j) - HY - y) / RH * 2, l = Math.exp(-(dx * dx * 1.1 + (dy - .55) * (dy - .55) * .9)); C.copy(M).lerp(A, klem(l * 1.5)).multiplyScalar(.55 + l * 1.25); c.setXYZW(j, C.r, C.g, C.b, 1 - .22 * l); } G.push(q, W.kule(.17, '#ffe0a0', [HX + x, HY + y + RH / 2 - .28, HZ + .2], 1, 2.6, 8)); }
    const bol = (w, h, d, f, x, y, z, r, gl) => G.push(W.boks(w, h, d, f, [HX + x, HY + y, HZ + z], r, gl, .07));
    for (let i = 0; i <= KOL; i++) bol(i && i < KOL ? KANT : .8, VH + .3, DYP, RD, -HW / 2 + i * BW + (i ? i === KOL ? .2 : 0 : -.2), Y0 + VH / 2, zm); for (let j = 0; j <= RAD; j++) { const y = Y0 + j * BH; bol(HW + .4, j && j < RAD ? .22 : .5, DYP + .2, TRE, 0, y - .06, zm); if (j < RAD) bol(HW + .3, PH * .98, .16, '#8a3a2a', 0, y + PH / 2, Z1 - .02); }
    bol(HW + 1, VH, .3, '#5b3622', 0, Y0 + VH / 2, z0 - .12); bol(HW + 1.6, Y0 - .1, DYP + .5, '#6b4229', 0, Y0 / 2 - .1, zm); // bakvegg og sokkel
    for (const s of [-1, 1]) { const w = HW / 2 + 1.3; bol(w * 1.03, .5, DYP + 2, '#7a2a26', s * w * .5, Y0 + VH + .72, zm + .2, [0, 0, -s * .1]); bol(w * 1.04, .5, DYP + 2.1, '#f6f9ff', s * w * .5, Y0 + VH + 1.1, zm + .2, [0, 0, -s * .1]); for (let i = 0; i < 9; i++) G.push(W.kule(.42, '#f6f9ff', [HX + s * (i + .5) * w / 9, HY + Y0 + VH + 1.02 - i * w / 90, HZ + Z1 + .85], [w / 9 * 1.5, .5 + .3 * (i % 2), .7], 1, 7)); } // taket, med snø som henger utover
    const P = ['#ff5a6a', '#ffd24a', '#6fb6ff', '#6fe0a0', '#ff9ae0'], nT = Math.round(HW / 1.1); for (let i = 0; i <= nT; i++) G.push(W.kule(.16, P[i % 5], [HX - HW / 2 + i * HW / nT, HY + Y0 + VH + .16 - .16 * Math.abs(Math.sin(i * PI / 4)), HZ + Z1 + .2], 1, 2.4, 6)); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) G.push(W.kule(.16, P[(i + 2) % 5], [HX + s * (HW / 2 + .3), HY + Y0 + .5 + i * (VH - .6) / 8, HZ + Z1 + .1], 1, 2.4, 6)); // lyslenka
    W.nett(smelt(G)); for (const [x, z, s, r] of [[-HW / 2 - 4.6, -3, 1.9, 0], [HW / 2 + 4.8, -2.4, 2.1, 2], [-HW / 2 - 8, 2, 1.3, 1], [HW / 2 + 8.6, 1.6, 1.4, 3]]) if (D.gran0) { const g = W.nett(D.gran0); g.position.set(HX + x, HY, HZ + z); g.rotation.y = r; g.scale.setScalar(s); } }
  const FB = VH + 5.2, FOV = 34, AV = FB / 2 / Math.tan(FOV * PI / 360); // kameraet står så hele hylla og toppen av haugen er med
  const HG = [[0, 5.4, .98, 0], [-10.6, 4.3, .9, .35], [10.6, 4.3, .92, -.4]], hauger = W.mange(D.skrot_haug || W.boks(9, 3, 4, '#8a5a33', [0, 1.5, 0]), 3); hauger.frustumCulled = false; hauger.visible = false;
  // Kalenderlukene spretter av når leken begynner
  const luker = W.mange(smelt([W.boks(RB, RH + .1, .22, '#a3342c', [0, 0, 0], undefined, 1, .08), W.boks(RB * .86, RH * .88, .1, '#c8483a', [0, 0, .12], undefined, 1, .05), ...[-1, 1].flatMap(a => [-1, 1].map(b => W.kule(.13, '#ffc93c', [a * RB * .43, b * RH * .43, .18]))), W.kule(.16, '#ffc93c', [RB * .38, 0, .28])]), N); luker.frustumCulled = false; luker.visible = false;
  const lukeT = i => .55 + (N > 12 ? 1.5 / N : .15) * ((i * 5) % N);

  // --- Farkostene ---
  const Q = new Map(); pids.forEach((p, i) => { const a = k.spillere.get(p); if (!a) return; const g = new Rigg(k, R, a, { figS }), q = { p, i, a, g, f: new T.Color(FARGE[a.p.fig % 12]), sm: 0, glad: 0, redd: 0, ok: false }; Q.set(p, q); a.visSkilt = false; g.klikk = e => { if (!apen || k.tid - e.inn > 1) return; const s = g.sted(e), P = g.verden(s[0], s[1], .5); k.sprut(P, 9, { farger: ['#ffffff', '#ffe0a0', '#d9c0a0'], fart: 2.4, opp: 1, liv: .5, tyngde: 3, str: .2, glod: 1.3 }); g.ryst = .45; }; });
  // Hvor langt farkosten stikker ut fra midten av setet: [venstre, høyre, ned, opp] i ruter. Hodet til figuren er med.
  const mal = g => { let a = -.55, b = .55, e = -1, f = 1.25; for (const q of g.deler) { if (q.borte) continue; const l = q.x - RX, n = q.y - RY; a = Math.min(a, l); b = Math.max(b, l + q.b); e = Math.min(e, n); f = Math.max(f, n + q.h); } return [a, b, e, f]; };

  // --- Navn: skilt som aldri dekker hverandre, i samme størrelse på skjermen uansett avstand. stor er høyden som andel av halve skjermen ---
  const lapper = new Map(), v1 = V3(0, 0, 0), v2 = V3(0, 0, 0), opp = V3(0, 1, 0), hoyre = V3(1, 0, 0), kastL = b => { if (!b.l) return; gr.remove(b.l); b.l.material.map.dispose(); b.l.material.dispose(); b.l = null; };
  function lapp(id, tekst, gull = false) { let b = lapper.get(id); if (!b) lapper.set(id, b = { n: '', p: V3(0, 0, 0), dy: 0, ny: 1, inn: 0, stor: .044, viktig: 0, fast: 0 }); const n = tekst.join('|') + gull; if (b.n !== n) { kastL(b); b.n = n; b.linjer = tekst.length; b.l = k.skilt(tekst, gull); b.l.renderOrder = gull ? 7 : 6; b.l.material.depthTest = false; b.l.visible = false; gr.add(b.l); b.inn = k.tid; } return b; }
  function visLapper(dt) {
    if (!kam) return; kam.updateMatrixWorld(); const f = Math.tan(kam.fov * PI / 360), ute = [], lagt = [], TAK = .74; opp.set(0, 1, 0).applyQuaternion(kam.quaternion); hoyre.set(1, 0, 0).applyQuaternion(kam.quaternion);
    for (const b of lapper.values()) { if (!b.l) continue; b.l.visible = false; if (!b.vis) { b.ny = 1; continue; } b.vis = false; v1.copy(b.p).applyMatrix4(kam.matrixWorldInverse); if (v1.z > -2) continue; b.dyp = -v1.z; v2.copy(b.p).project(kam); if (Math.abs(v2.x) > 1.02 || v2.y < -1 || v2.y > 1.05) continue; const c = b.l.material.map.image; b.nh = b.stor * (b.linjer > 1 ? 1.72 : 1); b.nb = b.nh * c.width / c.height / kam.aspect; b.nx = b.fast ? v2.x : klem(v2.x, -.98 + b.nb, .98 - b.nb); b.x0 = v2.x; b.y0 = v2.y; ute.push(b); }
    ute.sort((a, b) => b.viktig - a.viktig || a.y0 - b.y0);
    for (const b of ute) { let y = b.fast ? b.y0 : Math.min(TAK, b.y0 + b.nh), nr = 0; const start = y, krasj = y => lagt.some(q => Math.abs(q.nx - b.nx) < q.nb + b.nb && Math.abs(q.y - y) < (q.nh + b.nh) * .98); if (!b.fast) { while (nr++ < 26 && (y > TAK + .001 || krasj(y))) y = start + (nr % 2 ? 1 : -1) * Math.ceil(nr / 2) * b.nh * .7; if (nr > 26 && !b.viktig) { b.ny = 1; continue; } if (nr > 26) y = start; } b.y = y; lagt.push(b); b.dy = b.ny || b.fast ? y - b.y0 : mot(b.dy, y - b.y0, dt, 20); b.ny = 0; const e = b.dyp * f, s = k.sprett(klem((k.tid - b.inn) / .4)); b.l.visible = true; b.l.scale.set(b.nb * 2 * e * kam.aspect * s, b.nh * 2 * e * s, 1); b.l.position.copy(b.p).addScaledVector(opp, b.dy * e).addScaledVector(hoyre, (b.nx - b.x0) * e * kam.aspect); }
  }

  // --- Kameraet har sin egen demping, så det kan forutse ting i stedet for å henge etter ---
  const K = { p: V3(HX, HY + 9, HZ + 30), l: V3(HX, HY + 5, HZ), fov: 36 }, send = () => k.kamera([K.p.x, K.p.y, K.p.z], [K.l.x, K.l.y, K.l.z], K.fov, 45), sikt = (p, l, fov, dt, fart) => { const q = 1 - Math.exp(-dt * fart); K.p.lerp(v1.set(...p), q); K.l.lerp(v2.set(...l), q); K.fov += (fov - K.fov) * q; send(); }, klipp = (p, l, fov) => { K.p.set(...p); K.l.set(...l); K.fov = fov; send(); k.klippTil(); };
  const hylleKam = () => { const y = HY + FB / 2 + .05; return [[HX, y + .7, HZ + AV], [HX, y, HZ], FOV]; }, fokus = () => k.fokus(V(0, 6, .6), { bredde: 13 });

  const H = {
    Q, K, W, N, rom, tegner, lys, lapp, lapper, visLapper, sikt, klipp, send, mal, hauger, fokus, regi, get apen() { return apen; }, get m() { return m; },
    apne(straks = false) {
      apen = true; for (const q of Q.values()) { q.g.hel(); q.g.vis = true; q.g.helling = 0; q.a.skjul = false; q.sm = 0; q.xM = undefined; } hauger.visible = true; fokus(); const [p, l, f] = hylleKam(); klipp(straks ? p : [p[0] + 3, p[1] + 2, p[2] + 6], l, f);
      Object.assign(lys, { himmel: .46, mane: 1.75, front: .55, varm: 130, kant: 1.6, varmFarge: '#ffbe72', varmPos: [HX, HY + 9, HZ + 15] });
    },
    lukk() { apen = false; hauger.visible = luker.visible = false; W.nulltall(); k.fokus(false); for (const q of Q.values()) { q.g.hel(); q.redd = q.glad = 0; } },
    ramme(n) {
      const forste = !m; m = n; if (n.f === 'intro' && t0 < 0) t0 = k.tid - (2600 - n.om) / 1000; if (n.f !== 'intro' && t0 < 0) t0 = -99; if (n.f === 'bygg') regi.mat(n, navn);
      const tyv = {}; for (const h of n.h || []) { if (h.t === 'stjal' && Q.has(h.fra)) (tyv[h.fra] ||= []).push(h); if (h.t === 'rot' && Q.has(h.p)) { haugRist = 1; const x = klem(rom[Q.get(h.p).i][0], -9, 9); k.sprut(V(x, 2.6, 6.4), 22, { farger: ['#ffffff', '#dbe8ff', '#e6c08a'], fart: 4, opp: 5, liv: .9, tyngde: 10, str: .3, glod: 1.05 }); skrap = skrap.filter(s => k.tid - s.t < 1.1).slice(-12); for (let i = 0; i < 5; i++) skrap.push({ id: IDER[Math.floor(Math.random() * IDER.length)], p: V(x + (Math.random() - .5) * 3, 2.2, 5.6), vx: (Math.random() - .5) * 5, vy: 6 + Math.random() * 4, vz: Math.random() * 1.5, r: 4 + Math.random() * 8, t: k.tid }); } }
      for (const q of Q.values()) {
        const c = n.c?.[q.p]; if (c === undefined) continue; const haug = V(klem(rom[q.i][0] * .8, -11, 11), 2.4, 6), l = [...tyv[q.p] || []]; for (const t of l) { q.redd = k.tid + 2.8; const T_ = Q.get(t.p); if (T_) T_.glad = k.tid + 2.8; }
        const [ny] = q.g.sett(c, { straks: forste || !apen, fra: haug, til: id => { const j = l.findIndex(t => t.id === id), T_ = j >= 0 && Q.get(l[j].p); if (!T_) return haug; l.splice(j, 1); const r = rom[T_.i]; return { mal: V(r[0], r[1] - RH * .3, 2.6), varer: 1.3, bue: 5, sluttS: .5, ran: 1, framme: s => k.sprut(s.naa || haug, 18, { farger: ['#ffc928', '#fff2c0', '#c58bff'], fart: 3, opp: 3, liv: .7, str: .24, glod: 2 }) }; } });
        if (ny.length && !forste) q.glad = Math.max(q.glad, k.tid + 1); q.ok = n.f === 'bygg' && !!n.ok?.includes(q.p);
      }
    },
    start(dt) { tegner.start(); haugRist = Math.max(0, haugRist - dt * 1.6); },
    slutt(dt) { for (const s of skrap) { const e = k.tid - s.t; if (e > 1.1 || !apen) continue; O.position.set(s.p.x + s.vx * e, s.p.y + s.vy * e - 9 * e * e, s.p.z + s.vz * e); O.rotation.set(e * s.r, e * 4, e * s.r * 1.3); O.scale.setScalar(.55); O.updateMatrix(); tegner.del(s.id, O.matrix); } tegner.slutt(); visLapper(dt); },
    steg(dt, tid) {
      const e0 = tid - t0, naa = m?.f === 'bygg' ? regi.naa : null, hr = haugRist * haugRist; HG.forEach(([x, z, s, ry], i) => { const a = Math.sin(tid * 38 + i) * .05 * hr; W.sett(hauger, i, x, HY - .35 + Math.abs(Math.sin(tid * 27)) * .12 * hr, z, [s, s * (1 + a), s], 0, ry, a); }); hauger.instanceMatrix.needsUpdate = true;
      if (luker.visible && e0 >= 4.5) W.nulltall(); luker.visible = !!m && e0 < 4.5; if (luker.visible) { W.nulltall(); let c = 0; pids.forEach((p, i) => { const e = e0 - lukeT(i), q = Q.get(p); if (e > 0 && q && !q.apnet) { q.apnet = 1; q.glad = tid + 1.6; if (e < .4) { k.sprut(V(rom[i][0], rom[i][1], 1.6), N > 12 ? 9 : 22, { farger: ['#ffffff', '#ffd98a', '#ff8a7a'], fart: 5, opp: 2, liv: .8, tyngde: 8, str: .28, glod: 1.4 }); k.rist(.16); } } if (e > 1.6) return; const [x, y] = rom[i], f = Math.max(0, e), r = i % 2 ? 1 : -1, skj = e < 0 && e > -.35 ? Math.sin(tid * 60) * .05 * (1 + e / .35) : 0; O.position.set(HX + x + f * f * r * 1.5 + f * r * 2, HY + y + f * 7 - f * f * 13, HZ + Z1 + .2 + f * 6); O.rotation.set(-f * 3.4, f * r * 2.2, skj + f * r * 1.6); O.scale.setScalar(1); O.updateMatrix(); luker.setMatrixAt(c++, O.matrix); O.translateZ(.2); O.updateMatrix(); W.tall(i + 1, O.matrix, Math.min(RB * .5, RH * .55)); }); luker.count = c; luker.instanceMatrix.needsUpdate = true; if (!c) luker.visible = false; }
      for (const q of Q.values()) {
        const g = q.g, [x, y] = rom[q.i]; if (!k.spillere.has(q.p)) { g.vis = false; continue; } const [a, b, c, f] = mal(g), s = Math.min(S0 * 1.42, (RB - .28) / (b - a), (RH - .3) / (f - c + .15)); q.sm = q.sm ? mot(q.sm, s, dt, 5) : s; g.s = q.sm; const ny = q.xM === undefined; q.xM = ny ? (a + b) / 2 : mot(q.xM, (a + b) / 2, dt, 5); q.yM = ny ? c : mot(q.yM, c, dt, 5);
        g.x = HX + x - q.xM * g.s; g.y = HY + y - RH / 2 + .1 - q.yM * g.s; g.z = HZ - .05; g.rot = Math.sin(tid * 1.1 + q.i) * .012 + (q.redd > tid ? Math.sin(tid * 30) * .03 * (q.redd - tid) / 2.8 : 0); g.steg(dt, tegner); q.a.sk.modus = q.redd > tid ? 'trist' : q.glad > tid ? 'jubel' : q.ok ? 'dans' : 'ro';
        for (const l of g.lose) if (l.ran && l.naa && Math.random() < dt * 60) k.sprut(l.naa, 2, { farger: ['#ffc928', '#fff2c0', '#c58bff'], fart: 1.2, opp: .4, liv: .7, tyngde: 1.5, str: .24, glod: 2.2 });
        const L = lapp(q.p, [q.a.p.navn], q.ok), im = L.l.material.map.image; L.fast = 1; L.viktig = 0; L.stor = Math.min(PH / FB * .92, RB / FB * .94 * im.height / im.width); L.p.set(HX + x, HY + y - RH / 2 - PH / 2 - .1, HZ + Z1 + .2); L.vis = e0 > lukeT(q.i);
      }
      // Rolig kameraliv, og nærmere når noen har gjort noe tullete eller stjålet
      const [p, l] = hylleKam(); let P = [p[0] + Math.sin(tid * .21) * 1.1, p[1] + Math.sin(tid * .27) * .35, p[2] - (e0 < 3 ? 0 : .4)], B = l, fa = 2; const q = naa && Q.get(naa.p);
      if (q) { const v = naa.fra && Q.get(naa.fra), [x, y] = rom[q.i], w = v ? rom[v.i] : [x, y], cx = (x + w[0]) / 2, cy = HY + (y + w[1]) / 2, z = Math.min(1, Math.max(Math.abs(x - w[0]) + BW * 1.5, (Math.abs(y - w[1]) + BH * 1.45) * 1.78, 9) / (FB * 1.78)), u = v ? 1 : .82; if (z < .92) { const g = u * (1 - z * .55); P = [p[0] + cx * g, l[1] + (cy - l[1]) * g + .5, p[2] - AV * (1 - z) * u * .82]; B = [l[0] + cx * g, l[1] + (cy - l[1]) * g, l[2]]; fa = 3; } }
      sikt(P, B, FOV, dt, fa);
    },
    rydd() { for (const b of lapper.values()) kastL(b); },
  };
  return H;
}
