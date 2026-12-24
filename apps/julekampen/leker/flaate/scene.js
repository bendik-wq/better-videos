// Skrotflåten i 3D: byggingen skjer i den felles hylla, så bærer det utfor brygga og ut i fjorden, og til slutt står vinneren på skrothaugen.
import { sted } from '../felles/skrot/fysikk.js';
import { lagHylle } from '../felles/skrot/hylle.js';
import { BANE, vann } from './bane.js';
import { delt, flyter, R, regnTurer } from './regi.js';
import lagFjord, { SLUTT } from './fjord.js';
const Z0 = 500, HX = -330, PI = Math.PI, DEKK = 1, SKL = .62; // SKL: så mange sekunder før start sklir flåtene utfor brygga

export default (k, S) => {
  const { T, V3, klem, mot, mat, smelt } = k, D = delt(S), H = lagHylle(k, S, R, { x: HX, y: 0, z: Z0, regi: D.regi }), Q = [...H.Q.values()], n = Q.length, dz = n > 1 ? klem(15 / (n - 1), .7, 2.7) : 1, zB = -(n - 1) * dz / 2, zF = -zB, F = lagFjord(k, Z0, { bak: zB - 1.6, foran: zF + 1.6, z0: zB, dz, n }), glatt = u => { u = klem(u); return u * u * (3 - 2 * u); }, P = V3(0, 0, 0), O = new T.Object3D(), lys = H.lys, tilf = (a = 1) => (Math.random() - .5) * a;
  globalThis.__g = k.gruppe; // MÅL
  Q.forEach((q, i) => { q.zl = zB + i * dz; q.st = [0, 0, 0]; });
  // Snøen verkstedet står på
  { const g = new T.PlaneGeometry(150, 150, 60, 60).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ut = glatt((-z - 8) / 40); p.setXYZ(i, x + HX, ut * (3 + 3 * Math.sin(x * .09 + 1) + Math.sin(x * .21 + z * .2)) - .02, z + Z0 - 5); } g.computeVertexNormals(); const o = new T.Mesh(g, k.lys(new T.MeshStandardMaterial({ color: '#dfe7fb', roughness: .92, emissive: '#1b2a63', emissiveIntensity: .3 }), .25, { filt: .8, storrelse: .22, stoff: false })); o.receiveShadow = true; k.gruppe.add(o); }
  // Badering til hver, og én åre til det store padletaket
  const seg = (f, i) => F.ring(.62, .25, f, [0, 0, 0], [PI / 2, 0, i * PI / 4], 1, PI / 4 + .02), ringer = new T.InstancedMesh(smelt([0, 1, 2, 3, 4, 5, 6, 7].map(i => seg(i % 2 ? '#ffffff' : '#e8323f', i))), mat, n), aarer = new T.InstancedMesh(smelt([F.ror(.07, .08, 4.2, '#e6b878', [0, 0, 0]), F.boks(.7, 1.5, .12, '#d8202f', [0, -2.5, 0]), F.boks(.72, .22, .14, '#ffffff', [0, -2.1, 0]), F.ror(.09, .09, .6, '#5b3a24', [0, 2.1, 0])]), mat, n);
  for (const I of [ringer, aarer]) { I.castShadow = true; I.frustumCulled = false; k.gruppe.add(I); }
  const nisse = k.figur(0); nisse.pos.set(-2.05, 2.14, Z0 + zB - 5.1); nisse.mal.copy(nisse.pos); nisse.vend = .5;
  let m = null, fase = '', u = -99, uT = 0, uV = 0, straks = false, slutt = false, ring = false, plask = false, klippT = 0, vinner = null, vV = 0;
  const kam = { x: 0, D: 26, lav: 0 }, bunnen = g => H.mal(g)[2];

  // --- Overgangene mellom fasene ---
  function tilBrygga(rett) { H.lukk(); for (const q of Q) { q.g.a = q.a; q.g.s = 1; q.g.z = Z0 + q.zl; q.g.helling = 0; q.hi = 0; q.paa = new Set(); q.redn = null; q.aare = -9; q.b = null; q.a.skjul = false; q.lue = null; q.vrak = 0; } F.nullSpor(); ring = plask = false; kam.lav = 0; kam.x = 0; k.fokus(null); Object.assign(lys, { himmel: .5, mane: 1.65, front: .5, varm: 70, kant: 2.3 }); if (!rett) H.klipp([10, 4.4, Z0 + zF + 13], [-6.5, 5.6, Z0 + zF * .3], 40); }
  const plaskes = (x, y, z, st = 1) => { const p = V3(x, y, z); k.sprut(p, Math.round(26 * st), { farger: ['#ffffff', '#bfe2f4', '#7fb8d8'], fart: 3 * st ** .5, opp: 5.4 * st ** .5, liv: 1.1, tyngde: 11, str: .34, glod: 1.05, spre: 1.4 }); k.sprut(p, Math.round(9 * st), { farger: ['#dff2ff'], fart: 1.6, opp: 2.2, liv: .9, tyngde: 4, str: .8, glod: .7, spre: 2 }); };
  const bobler = (x, y, z, ant = 2) => k.sprut(P.set(x, y, z), ant, { farger: ['#e8fbff', '#a9dcec'], fart: .7, opp: .9, liv: .55, tyngde: 1, str: .3, glod: 1, spre: 1.1 });

  // --- Det som skjer underveis med én flåte ---
  function hendelse(q, h, gammel) {
    const g = q.g, [t, type, i] = h, [x, y] = q.st;
    if (type === 'tenn') q.paa.add(i); if (type === 'slukk') q.paa.delete(i);
    if (type === 'av' || type === 'smell') { q.paa.delete(i); if (gammel) { if (g.deler[i]) g.deler[i].borte = true; return; } if (type === 'smell') { const p = V3(x, y + .5, g.z); k.sprut(p, 90, { farger: ['#ff6a1e', '#ffd27a', '#ff3a5a', '#7fd4ff'], fart: 9, opp: 4, liv: 1.3, tyngde: 6, str: .4, glod: 2.2 }); k.sprut(p, 24, { farger: ['#3a3650', '#5a5470'], fart: 2.4, opp: 2.4, liv: 1.8, tyngde: -.6, str: 1.2, glod: .7 }); k.rist(.7); } g.mist(i, q.vx || 0, (q.vy || 0) + 2, 4.5); g.ryst = 1; q.redd = k.tid + 1.6; }
    if (gammel) return; if (type === 'turbo') { q.aare = k.tid; g.ryst = .8; q.glad = k.tid + 1.6; plaskes(x - 1.4, vann(x - 1.4, u) + .2, g.z + 1, 1.5); }
    if (type === 'sekk') { const p = g.verden(...g.sted(g.deler[i] || g.deler[0]), .6); k.sprut(p, 40, { farger: [['#ff6a1e', '#ffd27a'], ['#ff8ad8', '#ffd24a'], ['#c0cbe0', '#ffffff'], ['#17131a', '#3a3246']][h[3]] || ['#ffffff'], fart: 5, opp: 4, liv: 1.2, str: .34, glod: h[3] === 3 ? .8 : 1.8 }); }
    if (type === 'synk') { q.vx *= .2; plaskes(x, vann(x, u), g.z, 1.2); }
  }
  // Løse deler: de som flyter, blir liggende og duppe. Resten går rett til bunns med bobler etter seg
  function losDeler(q, dt) {
    for (const l of q.g.lose) { if (l.mal) continue; const y = vann(l.p.x, u); if (!l.vaat) { if (l.p.y > y - .1) continue; l.vaat = k.tid; l.ro = 1; l.flyt = flyter(l.id); l.r0 = Math.round(l.r / PI) * PI + tilf(.7); plaskes(l.p.x, y, l.p.z, .45); }
      if (l.flyt) { l.p.y = mot(l.p.y, y + .08, dt, 5); l.r = mot(l.r, l.r0 + (vann(l.p.x + .6, u) - vann(l.p.x - .6, u)) / 1.2 + Math.sin(k.tid * 1.7 + l.t0) * .12, dt, 3); l.rx = mot(l.rx, .5, dt, 2); l.ry = mot(l.ry, 0, dt, 2); } else { l.p.y -= dt * 1.5; l.r += dt * .8; if (Math.random() < dt * 5 && k.tid - l.vaat < 2.5) bobler(l.p.x, y + .1, l.p.z, 1); } }
    if (q.g.lose.some(l => l.p.y < -11)) q.g.lose = q.g.lose.filter(l => l.p.y > -11);
  }
  // Badering, bølgende figur og hatten eller anda som ligger igjen
  function iVannet(q, x, z, s, e, i) { const y = vann(x, u) + Math.sin(k.tid * 1.6 + i * 1.3) * .06 - 2.4 * (1 - k.sprett(klem(e / .55))), v = (vann(x + 1, u) - vann(x - 1, u)) / 2, a = q.a; a.skala = s; a.sk.rot.scale.setScalar(s); a.sk.pos.set(x, y - .62 * s, z); a.sk.mal.copy(a.sk.pos); a.sk.fall = 0; a.sk.rot.rotation.set(0, 0, v * .7 + Math.sin(k.tid * 1.3 + i) * .06); O.position.set(x, y + .06, z); O.rotation.set(.05, k.tid * .2 + i, v * .7); O.scale.setScalar(s * 1.08); O.updateMatrix(); ringer.setMatrixAt(ringer.count++, O.matrix); }
  const legg = (id, x, y, z, s, rx, ry, rz) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(s); O.updateMatrix(); H.tegner.del(id, O.matrix); };

  function seil(q, dt, i) {
    const g = q.g, b = q.b; g.vis = k.spillere.has(q.p); if (!g.vis) return; const nede = bunnen(g), y0 = DEKK - nede; q.a.sk.modus = q.redd > k.tid ? 'skrem' : q.glad > k.tid ? 'jubel' : u < 0 ? (u > -1.2 ? 'skrem' : 'dans') : 'ro';
    if (u < .12) { // på brygga, og så utfor kanten
      const v = klem((u + SKL) / (SKL + .12)), fr = v * v * (3 - 2 * v) * .5 + v * v * .5; q.x = -9.2 * (1 - fr) + .3 * fr; const kant = klem((q.x + 4.5) / 4.6); g.rot = -.16 * Math.sin(fr * PI) + Math.sin(k.tid * 9 + i) * .012 * (u > -3.2 && u < -SKL ? 1 : 0); g.x = q.x + (u > -2.4 && u < -SKL ? Math.sin(k.tid * 40 + i * 2) * .025 : 0); g.y = y0 + (BANE.y + vann(0, u) - y0) * kant * kant; g.ryst = Math.max(g.ryst, u > -2.4 ? .35 : 0); q.st = [g.x, g.y, g.rot]; q.vx = 6; if (b && u < 0) return; if (!b) return; }
    if (!b) return; const e = u - b.tid;
    if (e < 0) { const fx = q.st[0], fy = q.st[1]; sted(b, Math.max(0, u), q.st); const inn = klem(u / .5); if (dt > 0) { q.vx = mot(q.vx || 0, klem((q.st[0] - fx) / dt, -5, 16), dt, 8); q.vy = klem((q.st[1] - fy) / dt, -8, 8); } g.x = inn < 1 ? q.st[0] + .3 * (1 - inn) : q.st[0]; g.y = q.st[1]; g.rot = q.st[2]; }
    while (q.hi < b.hend.length && b.hend[q.hi][0] <= u) { const h = b.hend[q.hi++]; hendelse(q, h, u - h[0] > .5); }
    const X = b.slutt, wy = vann(X, u);
    if (e < 0) { // baugsprut, kjølvann og motorer
      const far = Math.abs(q.vx), foran = g.x + H.mal(g)[1] * .9, naer = Math.abs(g.x - H.K.l.x) < 34, tett = Math.min(1, 7 / n); if (naer) { if (far > 2 && Math.random() < dt * far * 3.2 * tett) k.sprut(P.set(foran, vann(foran, u) + .15, g.z + tilf(.8)), 2, { farger: ['#ffffff', '#cfeaf6'], fart: 1.1 + far * .16, opp: 1.1 + far * .34, liv: .6, tyngde: 9, str: .24, glod: 1.05, spre: .5 });
        for (const j of q.paa) { const p = g.dyse(j); if (!p) continue; const id = g.deler[j].id, vat = p.y < vann(p.x, u) + .1; if (vat) p.y = vann(p.x, u) + .15; if (Math.random() > dt * 34 * tett) continue; if (id === 'fyrverkeri' || id === 'sekk') k.sprut(p, 4, { farger: ['#ff6a1e', '#ffd27a', '#ff4a7a', '#7fd4ff'], fart: 2.2, opp: 1.4, liv: .6, tyngde: 3, str: .34, glod: 2.3, spre: .4 }); else if (['brus', 'slukker', 'grot', 'do'].includes(id)) k.sprut(p, 4, { farger: id === 'grot' ? ['#fff3d8', '#e8cfa0'] : ['#ffffff', '#dff2ff'], fart: 1.8, opp: 1.6, liv: .8, tyngde: 5, str: .46, glod: 1, spre: .5 }); else k.sprut(p, 2, { farger: ['#d6efff', '#9fc8e6'], fart: 1.3, opp: vat ? 2 : .5, liv: .5, tyngde: 3, str: .36, glod: .8, spre: .5 }); } }
    } else if (!b.sank) { // tida er ute, og de som flyter, ligger og dupper
      const g0 = q.st[1] - vann(X, b.tid), h = (vann(X + 1.2, u) - vann(X - 1.2, u)) / 2.4; g.x = X + klem(q.vx, 0, 4) * .5 * (1 - Math.exp(-e * 1.4)); g.y = mot(g.y, vann(g.x, u) + g0, dt, 9); g.rot = mot(g.rot, h * .8 + klem(q.st[2], -.5, .5) * .4, dt, 4); q.a.sk.modus = 'jubel';
    } else { // sank: vraket går ned, en hatt blir liggende, og så dukker eieren opp i en badering
      g.a = null; g.x = X + e * .3; g.y = q.st[1] - .25 * e - .55 * e * e; g.rot = q.st[2] + Math.min(1.1, e * .45) * (i % 2 ? -1 : 1); g.vis = g.y > -12; const A = q.a; A.skjul = e < 1.25; if (e < 1.25) { A.sk.pos.set(X, -4, g.z); A.sk.mal.copy(A.sk.pos); }
      if (e < 2.6 && Math.random() < dt * 16) bobler(X + tilf(2), wy + .1, g.z + tilf(1), 2); const opp = k.sprett(klem((e - .35) / .5)); if (e > .35) legg(i % 3 === 1 ? 'badeand' : 'lue', X + 1.55 + Math.sin(k.tid * .5 + i) * .2, wy + .22 - (1 - opp) * 1.4, g.z + .7, i % 3 === 1 ? .8 : .95, .1, i, Math.sin(k.tid * 1.8 + i) * .2 + (i % 3 === 1 ? 0 : -.3));
      if (e > 1.25) { if (!q.redn) { q.redn = 1; if (e < 2) { plaskes(X, wy, g.z, 1); A.sk.hoppOpp?.(0); } } A.sk.modus = e < 5 || m?.f === 'vis' ? 'jubel' : 'ro'; A.sk.vend = 0; iVannet(q, X, g.z, .82, e - 1.25, i); }
    }
    { const s = k.tid - q.aare, v = klem(s / .55); if (s < .8) { O.position.copy(g.verden(.15, .35, .75)); O.rotation.set(.12, 0, g.rot + 1.15 - 2.3 * glatt(v)); O.scale.setScalar(klem(s * 12) * klem((.8 - s) * 8) * 1.05); O.updateMatrix(); aarer.setMatrixAt(aarer.count++, O.matrix); if (v > .25 && v < .9) bobler(g.x + 1.6 - v * 3.2, vann(g.x, u) + .2, g.z + 1, 2); } }
  }

  // --- Kameraet: følger teten, og stuper ned i vannskorpa når det er fri sikt til lederen ---
  function filme(dt) {
    const hoyt = Math.sin(k.tid * .4) * .25;
    if (u < .05) { const v = glatt((u + 3.4) / 2.4), v2 = glatt((u + SKL) / SKL); H.sikt([10 - 3 * v + 3 * v2, 4.4 - .9 * v, Z0 + zF + 13 - 2 * v + v2 * 4], [-6.5 + 6 * v2, 5.6 - 3 * v2, Z0 + zF * .3], 40, dt, 5); return; }
    const L = Q.filter(q => q.b && q.g.a !== undefined && k.spillere.has(q.p)), i = L.filter(q => u < q.b.tid), sett = i.length ? i : L; if (!L.length) return; const vx = q => u < q.b.tid ? sted(q.b, u + .35)[0] : q.g.x, l = sett.reduce((a, b) => vx(b) > vx(a) ? b : a), lx = vx(l), gr = i.length ? i.filter(q => vx(q) > lx - 17) : [l], mn = Math.min(...gr.map(vx)), t = Math.tan(18 * PI / 180) * k.aspekt;
    const nylig = L.some(q => q.b.sank && u - q.b.tid > 0 && u - q.b.tid < 2.6 && Math.abs(q.b.slutt - lx) < 22), sp = [3.6, 9.6, 15.2].some((a, j) => u > a && u < a + [2.6, 3, 2.6][j]), dekket = L.some(q => q !== l && q.zl > l.zl && q.g.x > lx - 6.5 && q.g.x < lx + 4.5 && q.g.vis); kam.lav = mot(kam.lav, sp && i.length && !nylig && !dekket ? 1 : 0, dt, 2.6);
    const spenn = lx - mn, zM = mot(kam.z ?? 0, gr.reduce((a, q) => a + q.zl, 0) / gr.length, dt, 1.5), zS = Math.max(...gr.map(q => q.zl)) - zM, D = klem((spenn / 2 + 6.5) / t, i.length ? 14 : n > 8 ? 19 : 12.5, 30) + zS * .8; kam.z = zM; const cx = i.length ? Math.max(lx + 5.5 - D * t * .84, (lx + mn) / 2 + .8) : lx + D * t * (n > 8 ? .74 : .42); kam.x = kam.sist !== l && kam.sist ? mot(kam.x, cx, dt, 3) : mot(kam.x, cx, dt, 6); if (Math.abs(kam.x - cx) < .6) kam.sist = l; kam.D = mot(kam.D, D, dt, 1.6);
    const a = glatt(kam.lav), LZ = Z0 + l.zl, h1 = 2.1 + kam.D * .125, lavX = lx - .5, m_ = (p, q) => p + (q - p) * a; H.sikt([m_(kam.x + 1.5, lavX + 3.6), m_(h1 + hoyt, .28 + vann(lavX + 3.6, u) * .55), Z0 + m_(kam.z + kam.D, l.zl + 10.5)], [m_(kam.x, lavX), m_(h1 - kam.D * .115, 1.35), m_(Z0 + kam.z - .5, LZ)], m_(36, 42), dt, u < 1 ? 4 : 9);
    k.fokus(P.set(lx, 1, m_(Z0 + kam.z, LZ)), { bredde: m_(9 + zF, 7), styrke: .8 });
  }

  // --- Slutten: vinneren på skrothaugen, resten i baderinger rundt flåten ---
  let fT = 0; const rekkeP = [];
  function tilSlutt(S) {
    slutt = true; fT = k.tid; H.lukk(); F.nullSpor(); u = Math.max(u, 0); const fa = S.fasit; rekkeP.length = 0; for (const [p, ...mm] of fa.rekke) { const q = H.Q.get(p); if (!q) continue; if (fa.c[p] !== undefined) q.g.sett(fa.c[p], { straks: true }); q.g.hel(); q.g.a = null; q.a.skjul = false; q.best = Math.max(0, ...mm.filter(x => x !== null)); rekkeP.push(q); }
    vinner = rekkeP[0]; const v = vinner; H.klipp([SLUTT - 5, 3, Z0 + 30], [SLUTT, 3.4, Z0], 38); Object.assign(lys, { himmel: .5, mane: 1.7, front: .6, varm: 170, kant: 2.3 }); if (!v) return;
    k.fokus(V3(SLUTT, 3, Z0 + 2), { bredde: 9, styrke: .8 }); k.konfetti(V3(SLUTT, 6.5, Z0), 240); k.fest(1); k.lysshow?.(6, .8);
  }
  function stegSlutt(dt) {
    const e = k.tid - fT, v = vinner; u += dt; const vin = klem(e / 9); H.sikt([SLUTT - 5 + 7 * vin + Math.sin(k.tid * .3) * .5, 5.4, Z0 + 26 - 1.5 * vin], [SLUTT + .2, 4.35, Z0 + 1], 38, dt, 2.2); if (!v) return;
    const hopp = Math.abs(Math.sin(k.tid * 3.4)) * .25; v.a.skala = 1.2; v.a.sk.pos.set(SLUTT - .2, 4.55 + hopp, Z0 - .9); v.a.sk.mal.copy(v.a.sk.pos); v.a.sk.vend = 0; v.a.sk.modus = 'jubel'; const g = v.g, [a, b, c, d] = H.mal(g), s = Math.min(1.05, 6.4 / (b - a), 4.4 / (d - c)); g.s = s; g.vis = true; g.x = SLUTT + 5.9 - (a + b) / 2 * s; g.y = .9 - c * s; g.z = Z0 + 1.6; g.helling = 0; g.rot = Math.sin(k.tid * 1.2) * .03; g.steg(dt, H.tegner);
    const la = H.lapp(v.p, [v.a.p.navn, v.best + ' m'], true); la.p.set(SLUTT - .2, 7.35 + hopp, Z0 - .9); la.stor = .062; la.viktig = 2; la.vis = true;
    const andre = rekkeP.slice(1), per = Math.min(11, Math.max(6, Math.ceil(andre.length / 3))); andre.forEach((q, i) => { const rad = Math.floor(i / per), iRad = Math.min(per, andre.length - rad * per), j = i % per, plass = j % 2 ? (j + 1) / 2 : -j / 2, zz = 7.4 + rad * 2.3, b = Math.min(2.9, 23 / iRad); const x = SLUTT + (plass + (iRad % 2 ? 0 : -.5) + (rad % 2 ? .4 : 0)) * b; q.a.sk.modus = i < 2 ? 'dans' : i % 3 ? 'jubel' : 'ro'; q.a.sk.vend = 0; iVannet(q, x, Z0 + zz, .86, Math.max(0, e - .25 - i * .09), i); const l = H.lapp(q.p, [q.a.p.navn, q.best + ' m']); l.p.set(x, 1.85, Z0 + zz); l.stor = n > 12 ? .03 : .042; l.viktig = 0; l.vis = e > .4 + i * .09; });
    if (e < 7 && Math.random() < dt * 1.3) k.sprut(V3(SLUTT + tilf(30), 13 + Math.random() * 6, Z0 - 26), 80, { farger: [['#ff4458', '#ffd0d5'], ['#ffc928', '#fff2c0'], ['#4aa3ff', '#d5e8ff'], ['#3fe08c', '#d8ffe9']][Math.floor(Math.random() * 4)], fart: 11, opp: 1, liv: 1.7, tyngde: 3.5, str: .55, glod: 2.3, spre: 0, brems: .965 });
  }

  function navnelapper() {
    const ferdig = m.f === 'vis' || u > 21.3; for (const q of Q) { if (!k.spillere.has(q.p)) continue; const b = q.b, nede = b && u >= b.tid + (b.sank ? 1.25 : .2), l = H.lapp(q.p, nede ? [q.a.p.navn, b.meter + ' m'] : [q.a.p.navn], q === vinner && ferdig); if (b?.sank && u > b.tid && !nede) continue; const x = nede && b.sank ? b.slutt : q.g.x; l.p.set(x, nede && b.sank ? vann(x, u) + 1.7 : Math.max(vann(x, u) + 1.3, q.g.y + 1.75), q.g.z); l.stor = n > 14 ? .028 : n > 8 ? .034 : .04; l.viktig = q === vinner ? 2 : 0; l.fast = 0; l.vis = true; }
  }

  return {
    lys,
    spor() {},
    ramme(ny) {
      const for_ = m; m = ny; H.ramme(ny); D.m = ny; const bygger = ny.f === 'intro' || ny.f === 'bygg';
      if (bygger) { if (!H.apen) { for (const q of Q) { q.g.a = q.a; q.g.lose = []; } F.hav.visible = false; H.apne(!!for_); } fase = ny.f; return; }
      F.hav.visible = true; if (fase !== 'klar' && fase !== 'fly' && fase !== 'vis') { tilBrygga(ny.f !== 'klar'); straks = ny.f !== 'klar'; u = ny.f === 'klar' ? -ny.om / 1000 : ny.f === 'fly' ? ny.ft / 1000 : 22; vinner = null; }
      if (ny.f === 'klar') uT = -ny.om / 1000; else if (ny.f === 'fly') uT = ny.ft / 1000; else uT = null; uV = k.tid; fase = ny.f;
    },
    fasit(S) { tilSlutt(S); },
    steg(dt, tid) {
      H.start(dt); ringer.count = aarer.count = 0;
      if (slutt) { stegSlutt(dt); F.steg(dt, u, SLUTT, H.K.p.y, 0); }
      else if (H.apen || !m) { if (m) H.steg(dt, tid); F.steg(dt, tid, HX, 9, 0); }
      else {
        u += dt; if (uT !== null) { const e = uT + (tid - uV) - u; u += Math.abs(e) > .35 ? e : e * Math.min(1, dt * 5); } if (m.f === 'klar') u = Math.min(u, .1);
        regnTurer(D, m, 5); Q.forEach((q, i) => { const t = D.turer[q.p]; if (t && t.r === m.r && t.b !== q.b) { q.b = t.b; F.settSpor(i, t.b, 1.9); } });
        if (!ring && u > -.75) { ring = true; F.ring_(); nisse.modus = 'jubel'; } if (u < -1) nisse.modus = u > -3 ? 'prat' : 'ro';
        if (!plask && u > -.06) { plask = true; if (u < 1) { k.rist(.55); for (const q of Q) if (k.spillere.has(q.p)) { plaskes(1 + tilf(), .2, q.g.z, 1.5); plaskes(-1.5 + tilf(), .2, q.g.z, .9); } } }
        if (!vinner && Q.every(q => !q.b || u > q.b.tid) && Q.some(q => q.b)) vinner = Q.filter(q => q.b).reduce((a, b) => b.b.slutt > a.b.slutt ? b : a);
        Q.forEach((q, i) => seil(q, dt, i)); let lead = 0; for (const q of Q) if (q.g.vis) { lead = Math.max(lead, q.g.x); q.g.steg(dt, H.tegner, { bakke: () => -999 }); losDeler(q, dt); }
        filme(dt); navnelapper(); lys.varmPos = [H.K.l.x + 3, 9, Z0 + zF + 9]; F.steg(dt, u, H.K.l.x, H.K.p.y, lead);
      }
      nisse.steg(tid, dt); for (const I of [ringer, aarer]) { I.visible = I.count > 0; I.instanceMatrix.needsUpdate = true; } H.slutt(dt);
    },
    rydd() { H.rydd(); F.rydd(); },
  };
};
