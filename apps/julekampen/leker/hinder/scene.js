// Løpet i 3D. Fem felt fyller løypa på tvers, og hvert slag hinder er ett tegnekall.
import { START, MAL, KLAR, VARER, SVEIP, FART, vei } from './bane.js';
const NAVN = ['snomur', 'gaver', 'ved', 'ball', 'kake', 'girlander', 'istapper', 'sokker'], SKALL = [['#ffffff', '#cfe4ff'], ['#e8455a', '#ffc42e', '#2f6fd6'], ['#8a5a34', '#e8bd84'], ['#ffffff', '#dfeaff'], ['#bd6c30', '#ffffff', '#ff7ad9'], ['#2b9464', '#ffd24a', '#d8202f'], ['#dff3ff', '#8ccaf5'], ['#d8202f', '#2f6fd6', '#ffffff']];
const BRANN = [['#ffffff', '#bfe0ff'], ['#ffffff', '#7cc4ff', '#bfe0ff'], ['#ffe27a', '#ffb02e', '#ffffff'], ['#ff6a1e', '#ffb02e', '#ffe27a']], HOPP = 1.6;
export default (k, S) => {
  const { T, V3, LOYPE: Z, del, smelt, mat, deler } = k, bane = S.spor.lek.bane, H = Math.PI / 2, O = new T.Object3D(), hc = new T.PerspectiveCamera(), v3 = V3(0, 0, 0), minne = new Map(), svak = k.kvalitet >= 2;
  const inst = (geo, n, skygge = true) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = skygge; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; k.gruppe.add(m); return m; };
  const sett = (m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(m.count++, O.matrix); };
  const felt = NAVN.map((n, t) => { const a = bane.filter(h => h[1] === t).length; return a ? inst(deler['hinder_' + n], a * (t === 3 ? 11 : 5)) : null; }), hoye = bane.filter(h => vei(h[1]) === 2).length;
  const stolper = inst(deler.hinder_stolpe, hoye * 2 || 1), piler = [inst(deler.hinder_opp, bane.length, false), inst(deler.hinder_ned, bane.length, false)];
  // Matta foran hvert hinder viser hvor man skal trykke: gul er opp, blå er ned
  const pilform = s => { const q = new T.Shape(); [[0, .42], [-.36, 0], [-.15, 0], [-.15, -.4], [.15, -.4], [.15, 0], [.36, 0]].forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y * s)); return new T.ShapeGeometry(q).rotateX(-H); };
  const matte = (f, s) => smelt([del(new T.BoxGeometry(1.15, .05, 14.8), f, [0, .06, 0], 1, [0, 0, 0], 1.35), ...[-1, 1].map(q => del(new T.BoxGeometry(.1, .06, 14.8), '#ffffff', [q * .58, .06, 0])), ...[-6, -3, 0, 3, 6].map(z => { return del(pilform(s), '#ffffff', [0, .095, z], 1.25, [0, 0, 0], 1.2); })]);
  const matter = [inst(matte('#ffb000', 1), bane.length, false), inst(matte('#1f7dff', -1), bane.length, false)];
  const start = new T.Mesh(smelt(Array.from({ length: 30 }, (_, i) => del(new T.BoxGeometry(.5, .03, .5), (i + (i / 15 | 0)) & 1 ? '#1c1430' : '#ffffff', [START + 1.1 + (i / 15 | 0) * .5, .07, Z - 7 + (i % 15)], [1, 1, 2]))), mat); start.receiveShadow = true; k.gruppe.add(start);
  // Snømenn som heier langs løypa
  const FF = ['#ff5468', '#ffc42e', '#5aa8ff', '#54d08a', '#d890ff'].map(c => new T.Color(c)), fans = []; let fr = 5; const rnd = () => (fr = fr * 16807 % 2147483647) / 2147483647;
  for (let x = START - 8; x < MAL + 24; x += 1.5 + rnd() * 1.7) fans.push([x, Z - 8.9 - (rnd() < .4 ? 1.6 : 0) - rnd() * .5, .85 + rnd() * .35, rnd() * 6, fans.length % 5]);
  const fan = inst(deler.hinder_fan, 40, false), klaer = inst(deler.hinder_klaer, 40, false), uro = bane.map(() => ({})), rull = bane.map(() => 0);
  let slutt = false, ryddet = 0;
  let klokke = 0, cx = START + 3, spenn = 4, w = 0, forst = START, mal1 = 0, orden = [], pall = null;
  const n0 = S.spillere.length, BR = k.klem(n0 * 1.4, 5, 12), lane = i => Z + .5 - BR / 2 + (i + .5) * BR / n0, ndc = (x, y, z) => v3.set(x, y, z).project(hc);
  const hent = (id, i = minne.size) => { let b = minne.get(id); if (!b) { minne.set(id, b = { x: START, vis: START, v: 0, f: 0, t0: 0, rekke: 0, plass: 0, z: lane(i), salto: 0, av: 0, i, fot: 0 }); } return b; };
  const kamera = dt => {
    const L = [...minne.values()], ute = L.filter(b => !b.plass), alle = L.length ? Math.max(...L.map(b => b.vis)) : START, best = ute.length ? Math.max(...ute.map(b => b.vis)) : MAL; forst = Math.max(START, best);
    const vent = mal1 && k.tid - mal1 > 3.2 && ute.length && best < MAL - 13; w = k.mot(w, (alle > MAL - 9 || mal1) && !vent ? 1 : 0, dt, 2.2); // målfotoet
    const naer = ute.filter(b => b.vis > best - 15), sp = naer.length ? best - Math.min(...naer.map(b => b.vis)) : 0; spenn = k.mot(spenn, sp, dt, 1.2); cx = k.mot(cx + (naer.length && klokke > KLAR ? FART * dt : 0), Math.min(MAL + 1, forst - spenn * .5 + 2.2), dt, 2.4);
    const D = 18.6 + spenn * .72 + (n0 > 12 ? 2 : 0), inn = k.klem((klokke - 600) / (KLAR - 700)), e = inn * inn * (3 - 2 * inn), bl = (a, b, u) => a.map((q, i) => q + (b[i] - q) * u);
    let p = bl([START + 9.5, 4.2, Z + 9.5], [cx + 5.2, D * .43, Z + D], e), l = bl([START - .4, 2.5, Z - 1], [cx + .5, .9, Z - .1], e), f = 40 - 14 * e; const W = w * w * (3 - 2 * w); p = bl(p, [MAL + 7.5, 9.2, Z + 26], W); l = bl(l, [MAL - 1.6, 1.4, Z - .4], W);
    if (!Number.isFinite(p[0])) return; k.kamera(p, l, f, 300); hc.position.set(...p); hc.lookAt(...l); hc.fov = f; hc.aspect = k.aspekt; hc.updateProjectionMatrix(); hc.updateMatrixWorld();
  };
  const hindre = tid => {
    for (const m of [...felt, stolper, ...piler, ...matter, fan, klaer]) if (m) m.count = 0; const mx = slutt ? MAL - 12 : cx + (MAL - 2 - cx) * w;
    bane.forEach(([x, t], i) => {
      if (slutt ? Math.abs(x - mx) > 34 : x < mx - 17 || x > mx + 21) return; const hoy = vei(t) === 2, m = felt[t], u = uro[i], puls = i === bane.findIndex(h => h[0] > forst - .3), rist = s => { const q = tid - (u[s] || -99); return q < 2 ? Math.exp(-q * 3.2) * Math.sin(q * 13 + .4) : 0; };
      if (t === 3) { // ballene ruller mot flokken og blir liggende og spinne
        const naer = k.klem((x - forst - 6) / 10); rull[i] = Math.max(0, naer * naer * 9); for (let s = 0; s < 11; s++) sett(m, x + rull[i], .56 + Math.abs(Math.sin(tid * 5 + s * 2)) * (naer > 0 && naer < 1 ? .28 : .04) + Math.abs(rist(s >> 1)) * .7, Z - 6.8 + s * 1.36, s * 1.1, 0, tid * (naer > 0 && naer < 1 ? 7 : .5) + s, 1 - (s % 3) * .06);
      } else for (let s = 0; s < 5; s++) { const z = Z + (s - 2) * 3, r = rist(s); if (!hoy) sett(m, x, 0, z, 0, s % 2 && t !== 2 ? Math.PI : 0, -r * .55); else { const a = r * .8 + Math.sin(tid * 1.7 + s + x) * .05, P = 2.5; sett(m, x + Math.sin(a) * P * .8, P - Math.cos(a) * P, z, 0, s % 2 ? Math.PI : 0, a * (s % 2 ? -1 : 1) * (s % 2 ? -1 : 1)); } }
      if (hoy) for (const s of [-1, 1]) sett(stolper, x, 0, Z + s * 7.55);
      sett(piler[hoy ? 1 : 0], x, (hoy ? 4.7 : 3) + Math.sin(tid * 5 + i) * .16 * (hoy ? -1 : 1), Z - 7.7, 0, 0, 0, puls ? 1.35 + Math.sin(tid * 9) * .12 : 1.05); sett(matter[hoy ? 1 : 0], x - .4 - FART * SVEIP / 1000 - .25, 0, Z);
    });
    for (const [x, z, s, f, c] of fans) { if (Math.abs(x - mx) > 25 || fan.count > 39 || (svak && c > 2)) continue; const gir = slutt || Math.abs(x - forst) < 9 ? 1 : .18; klaer.setColorAt(fan.count, FF[c]); for (const f0 of [fan, klaer]) sett(f0, x, k.hoyde(x, z) - .1 + Math.abs(Math.sin(tid * (3.4 + s) + f)) * .7 * gir, z, 0, Math.sin(f) * .3, Math.sin(tid * 4 + f) * .1 * gir, s); }
    for (const m of [...felt, stolper, ...piler, ...matter, fan, klaer]) if (m) m.instanceMatrix.needsUpdate = true; if (klaer.instanceColor) klaer.instanceColor.needsUpdate = true;
  };
  const str = n0 > 24 ? .34 : n0 > 12 ? .4 : .5, skala = (s, h) => s.scale.set(s.material.map.image.width / s.material.map.image.height * h, h, 1);
  return {
    spor(S, skifte) { kamera(0); k.klippTil(); k.liste().forEach((a, i) => { const b = hent(a.p.pid, i); a.visSkilt = false; a.sk.rot.rotation.order = 'YXZ'; a.sk.modus = 'ro'; a.sk.vend = H; a.sk.fart = 0; if (skifte) { a.sk.fall = 3 + i % 7 * .5; a.sk.rot.rotation.y = .5; } b.skilt ||= k.skilt([a.p.navn]); b.kant ||= k.skilt(['‹ ' + a.p.navn], true); b.kant.material.depthTest = false; b.kant.visible = false; b.skilt.renderOrder = 6; b.kant.renderOrder = 8; k.gruppe.add(b.skilt, b.kant); }); },
    ramme(m) {
      klokke = m.t; for (const [id, q] of Object.entries(m.sp)) {
        if (!k.spillere.has(id)) continue; const ny = !minne.has(id), b = hent(id); b.x = q[0]; b.v = q[1]; if (ny || !b.sett) { b.vis = q[0]; b.sett = 1; } const t0 = k.tid - q[3] / 1000;
        if (q[2] !== b.f || (q[2] && t0 - b.t0 > .3)) { if (b.f === 1 && q[2] !== 1) b.land = 1; b.f = q[2]; b.t0 = t0; if (q[2]) b.salto = 0; if (q[2] === 1) k.sprut(V3(b.vis, .15, b.z), 7, { farger: BRANN[0], fart: 1.8, opp: 1.4, liv: .5, str: .22, glod: 1 }); }
        b.rekke = q[4]; if (q[5] && !b.plass) { b.plass = q[5]; }
      }
      for (const h of m.h) {
        const b = minne.get(h.p); if (!b) continue;
        if (h.t === 'treff') { const [x, t] = bane[h.i], hoy = vei(t) === 2; b.hoy = hoy; uro[h.i][k.klem(Math.round((b.z - Z) / 3 + 2), 0, 4)] = k.tid; const synlig = Math.abs(x - cx) < 14; k.sprut(V3(x, hoy ? 1.8 : .7, b.z), n0 > 12 ? 14 : 34, { farger: SKALL[t], fart: 4.5, opp: 3.6, liv: 1, tyngde: 12, str: .26, glod: 1.1 }); k.sprut(V3(x + .4, 2.2, b.z), 6, { farger: ['#ffe27a'], fart: 2.4, opp: 2.5, liv: .8, tyngde: 4, str: .24, glod: 2 }); if (synlig) k.rist(n0 > 12 ? .28 : .42); }
        if (h.t === 'perf') { b.salto = k.tid; k.sprut(V3(b.vis, 1.2, b.z), 14, { farger: ['#ffe27a', '#fff2c0', '#ffc42e'], fart: 3.4, opp: 1, liv: .6, tyngde: 2, str: .22, glod: 2 }); }
        if (h.t === 'mal') { b.plass = h.n; const u = V3(MAL, 3, b.z); if (h.n === 1) { mal1 = k.tid; k.slag(1); k.rist(.5); for (const s of [-1, 1]) k.konfetti(V3(MAL, 6.5, Z + s * 5), 170); } else if (h.n < 6) k.konfetti(u, 45); }
      }
    },
    fasit(S) {
      slutt = true; orden = S.fasit.rekke.map(r => r[0]); minne.forEach(b => { if (b.skilt) b.skilt.visible = b.kant.visible = false; }); const HO = [1.15, .7, .42];
      pall = new T.Mesh(smelt([['#ffc42e', 0, 7.4], ['#dfe8f5', -2.5, 6.8], ['#d08a4e', 2.5, 6.8]].flatMap(([f, z, x], i) => [del(new T.CylinderGeometry(1.05, 1.15, HO[i], 28), f, [MAL + x, HO[i] / 2, Z + z]), del(new T.CylinderGeometry(1.0, 1.05, .1, 28), '#ffffff', [MAL + x, HO[i] + .03, Z + z])])), mat); pall.castShadow = pall.receiveShadow = true; k.gruppe.add(pall);
      const rest = Math.max(0, orden.length - 3), per = Math.max(4, Math.min(11, Math.ceil(rest / Math.ceil(rest / 9 || 1)))); let i = 0;
      for (const id of orden) { const a = k.spillere.get(id); if (!a) continue; const j = i - 3, rad = Math.floor(j / per), m = Math.min(per, rest - rad * per), p = i < 3 ? [MAL + [7.4, 6.8, 6.8][i], HO[i] + .05, Z + [0, -2.5, 2.5][i]] : rest < 7 ? [MAL + 4.4, 0, Z + [-1.3, 1.3, -4.2, 4.2, -5.9, 5.9][j]] : [MAL + 4 - rad * 1.7, 0, Z + (j % per - (m - 1) / 2) * Math.min(1.75, 12.5 / per) + (rad % 2 ? .5 : 0)]; a.fast = p; a.skjul = false; a.visSkilt = i < 3 || rest < 7; a.loft = i > 2 ? (j % 2) * .55 : 0; a.sk.rot.rotation.order = 'YXZ'; a.sk.rot.rotation.x = 0; a.sk.rot.rotation.y = H; a.sk.pos.set(...p); a.sk.mal.set(...p); a.sk.vend = H; a.sk.fart = 0; a.sk.fall = i < 3 ? 1.5 + (2 - i) * 1.6 : .01; a.sk.modus = i < 3 ? 'jubel' : i < orden.length / 2 ? 'dans' : i === orden.length - 1 ? 'trist' : 'ro'; a.skala = i ? 1 : 1.2; i++; }
      k.kamera([MAL + 23, 4.4, Z + 4.4], [MAL + 5, 2.6, Z - .1], 34, 1.4); k.klippTil(); k.kamera([MAL + 20.5, 3.6, Z + 1.8], [MAL + 5, 2.6, Z], 34, .7); k.fest(1); for (const s of [-1, 1]) k.konfetti(V3(MAL + 7, 1, Z + s * 5), 170);
    },
    steg(dt, tid) {
      if (slutt) { hindre(tid); if (Math.random() < dt * 14) k.sprut(V3(MAL + 3 + Math.random() * 6, 9, Z + (Math.random() - .5) * 13), 2, { fart: 1, opp: 0, liv: 4, tyngde: 1.6, str: .2 }); return; }
      if (klokke < KLAR) klokke += dt * 1000 * .02; kamera(dt); hindre(tid); let kant = 0, malNr = 0; const kantH = [], budsjett = Math.min(26, 150 / n0);
      for (const a of k.liste()) {
        const b = minne.get(a.p.pid); if (!b) { a.skjul = true; continue; } const { sk } = a; let y = 0, ax = 0, dx = 0, gaa = b.v > .5;
        if (b.plass) { const mx = MAL + 2.4 + (b.plass - 1) % 5 * 1.3; b.vis = b.vis < mx ? Math.min(mx, b.vis + dt * 5) : b.vis; gaa = b.vis < mx - .05; sk.modus = b.plass <= 3 ? 'jubel' : 'dans'; sk.vend = gaa ? H : .35; sk.pos.set(b.vis, 0, b.z); sk.rot.rotation.x = 0; }
        else {
          b.x += b.v * dt; b.vis = k.mot(b.vis + b.v * dt, b.x, dt, 9); const u = tid - b.t0; sk.vend = H; sk.modus = klokke < KLAR ? 'ro' : 'skrem'; if (klokke < KLAR) { sk.vend = klokke > 1500 ? H : .5; if (klokke > 2400) ax = .18; }
          if (b.f === 1) { const q = Math.min(1, u / (VARER / 1000)); y = 4 * HOPP * q * (1 - q); gaa = false; ax = -.25 + q * .5; if (b.salto) { const s = Math.min(1, (tid - b.salto) / .3); ax += s * Math.PI * 2; } }
          else if (b.f === 2) { gaa = false; sk.modus = 'dukk'; ax = -.42 * Math.min(1, u * 9); if (Math.random() < dt * budsjett * 1.3) k.sprut(V3(b.vis + .5, .12, b.z), 2, { farger: BRANN[0], fart: 1.6, opp: 1.8, liv: .5, str: .26, glod: 1 }); }
          else if (b.f === 3) { gaa = false; if (b.hoy) { ax = -1.5 * Math.min(1, u / .16) * (1 - k.klem((u - .58) / .24)); y = .42 * Math.abs(Math.sin(ax)); sk.modus = 'skrem'; } else { const q = Math.min(1, u / .6); ax = q * Math.PI * 2; y = 1 - Math.cos(ax) + Math.sin(q * Math.PI) * .5; dx = -Math.sin(ax); sk.modus = u < .6 ? 'skrem' : 'trist'; } }
          else if (gaa) ax = .1 + Math.min(b.rekke, 8) * .015;
          if (b.f === 1 && ax > 1) { const r = ax; y += 1 - Math.cos(r); dx = -Math.sin(r); }
          if (b.land) { b.land = 0; k.sprut(V3(b.vis, .12, b.z), 8, { farger: BRANN[0], fart: 2.2, opp: 1.3, liv: .5, str: .24, glod: 1 }); }
          if (gaa && klokke > KLAR) { const nv = b.rekke >= 9 ? 3 : b.rekke >= 6 ? 2 : b.rekke >= 3 ? 1 : 0; if (Math.random() < dt * budsjett * (.35 + nv * .45)) k.sprut(V3(b.vis - .45, .15 + nv * .05, b.z), 1 + nv, { farger: BRANN[nv], fart: 1 + nv * .4, opp: 1.4 + nv * .7, liv: .5 + nv * .12, tyngde: nv > 1 ? 1 : 6, str: .2 + nv * .06, glod: nv > 1 ? 1.8 : 1.05 }); }
          sk.rot.rotation.x = ax; sk.pos.set(b.vis + dx, y, b.z);
        }
        sk.fart = 0; sk.mal.set(sk.pos.x + (gaa ? .3 : 0), sk.pos.y, b.z);
        const p = ndc(b.vis, 1, b.z), borte = !b.plass && p.x < -.96 && klokke > KLAR; a.skjul = p.x < -1.12; if (b.skilt) { b.px = p.x; b.py = p.y; b.skilt.visible = !borte && p.x > -1 && !b.dekt; b.skilt.position.set(sk.pos.x - (b.f === 3 ? dx : 0), Math.max(y, 0) * (b.f === 3 ? .4 : 1) + 2.36, b.z); skala(b.skilt, str); b.skilt.material.opacity = a.p.på ? 1 : .4; b.kant.visible = false; if (borte) kantH.push(b); }
      }
      if (tid - ryddet > .45) { // navn som ville dekket et navn lenger framme, venter til det blir plass
        ryddet = tid; const vist = []; for (const b of [...minne.values()].sort((a, b) => (a.plass || 99) - (b.plass || 99) || b.vis - a.vis)) { if (!b.skilt || b.px === undefined) continue; const br = b.skilt.scale.x * .052, h = b.skilt.scale.y * .11; b.dekt = vist.some(o => Math.abs(o.px - b.px) < (o.br + br) * .9 && Math.abs(o.py - b.py) < h * 1.5); if (!b.dekt) vist.push({ px: b.px, py: b.py, br }); }
      }
      kantH.sort((a, b) => b.vis - a.vis).slice(0, 5).forEach((b, i) => { const s = b.kant; s.visible = true; v3.set(-.92, -.2 - i * .115, .5).unproject(hc).sub(hc.position).normalize().multiplyScalar(12).add(hc.position); s.position.copy(v3); s.center.set(0, .5); skala(s, .3); });
    },
    rydd() { for (const a of k.spillere.values()) { a.sk.rot.rotation.order = 'XYZ'; a.sk.rot.rotation.x = 0; delete a.fast; } },
    lys: { himmel: .6, mane: 1.15, front: .85, varm: 85 },
  };
};
