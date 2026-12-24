// Torget er blitt en hundepark. Eierne står i bue med dyret sitt foran seg og en skål gull ved siden av. Når alt er valgt, spilles én akt om gangen foran kameraet.
// Serveren har regien (m.a og m.u). Her blir den til bilder: løpe bort, gjøre det, smell på TREFF, løpe hjem.
import { DYR, kjeledyrnavn } from '../felles/dyr/dyr.js';
import { lagFlokk, MOT_KAMERA } from '../felles/dyr/flokk.js';
import { halsband, TREFF } from './tv.js';
export default (k, S) => {
  const { T, V3, mat, deler, klem, sprett } = k, G = k.gruppe, F = lagFlokk(k, { maks: Math.max(12, S.spillere.length + 10) }), O = new T.Object3D(), pl = new Map(), stort = S.spillere.length > 9, venter = [];
  const lag = (g, n, skygge = true) => { const m = new T.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = skygge; m.count = 0; G.add(m); return m; }, MAKS = S.spillere.length + 8;
  const skaaler = lag(deler.dyr_skaal || k.del(new T.CylinderGeometry(.5, .36, .34, 24), '#e0322f', [0, .17, 0]), MAKS), haug = lag(deler.dyr_haug ||= k.smelt([k.del(new T.SphereGeometry(.44, 18, 9, 0, 6.3, 0, 1.6), '#ffc93c', [0, 0, 0], [1, .72, 1]), ...Array.from({ length: 9 }, (_, i) => k.del(new T.CylinderGeometry(.13, .13, .05, 14), i % 2 ? '#ffe28a' : '#ffb81f', [Math.cos(i * 2.4) * (.08 + i * .032), .30 - i * .022, Math.sin(i * 2.4) * (.08 + i * .032)], 1, [i * .9, 0, i * 1.3 % 1]))]), MAKS), gaver = [0, 1, 2, 3].map(i => deler['gave' + i] && [lag(deler['gave' + i], MAKS), lag(deler['lokk' + i], MAKS)]);
  let m = null, akt = '', truffet = false, slutt = null, N = 0, FS = 1, DS = 1, R = 1, scenen = { x: 0, z: 5.6 }, tekster = [];

  // Hvor alle står: én bue til ni, ellers flere rader som er forskjøvet, så dyrene synes mellom eierne foran
  function plassering() {
    const L = k.liste(); N = L.length; R = N <= 9 ? 1 : N <= 18 ? 2 : N <= 30 ? 3 : 4; const per = Math.ceil(N / R), dx = Math.min(2.9, 14.8 / Math.max(1, per - .4)); FS = klem(dx / 2.2, .62, 1.06); DS = klem(dx / 2.25, .56, .98); scenen.z = R > 1 ? 6.4 : 5.4;
    L.forEach((a, i) => { const r = i / per | 0, q = Math.min(per, N - r * per), j = i % per - (q - 1) / 2 + (R > 1 && r % 2 ? .5 : 0), x = j * dx, z = 1.5 - r * 3.1 * FS - (R === 1 ? .035 * x * x * -.35 : 0); let p = pl.get(a.p.pid); if (!p) { pl.set(a.p.pid, p = { a, nr: i, apen: 0, lokk: 0, vis: null, tall: null, gave: i % 4, d: null }); a.sk.pos.set(x, 0, z); } p.a = a; p.hx = x * .93 - .12 * dx; p.hz = z + 1.75 * FS; p.sx = x * .93 + .40 * dx * (R === 1 ? .92 : .8); p.sz = z + 1.75 * FS + .25; a.sk.mal.set(x, 0, z - .15); a.sk.vend = 0; a.skala = FS; a.nr2 = i; if (p.d && !p.ute) p.d.flytt(p.hx, 0, p.hz); });
  }
  const kamHele = (treg = 2) => R === 1 ? k.kamera([0, 4.5, 16 + Math.max(0, N - 6) * .4], [0, 1.65, 1.6], 38, treg) : k.kamera([0, 6.6 + R * 1.05, 10.9 + R * .95], [0, 1.0, 1.7 - R * 1.0], 35, treg);
  function adopter(p, d, brått, sp) { // dyret spretter ut av pakka
    if (p.d) { if (p.d.d === d) return; F.fjern(p.d); } p.d = F.ny(d, { x: p.hx, z: p.hz, str: DS, farge: halsband(p.nr), sp }); p.d.fin = 0; if (brått) { p.apen = 1; return; } if (p.apen < .02) { p.apen = .02; k.sprut(V3(p.hx, .8, p.hz), 34, { farger: ['#ffd257', '#ffffff', '#ff5a6e', '#7ad0ff'], fart: 4.5, opp: 5, liv: 1.1, tyngde: 9, str: .17, glod: 1.4 }); } p.d.gjor('hopp', { hoyde: 1.9 }); p.d.klem = 1; p.a.sk.modus = 'jubel'; p.jub = k.tid + 1.6; k.slag(.25);
  }
  const alleDyr = (S, brått) => { const D = S.fasit?.dyr || S.spor?.lek?.dyr || {}, n = S.spor?.lek?.unger || {}; for (const [pid, v] of Object.entries(D)) { const p = pl.get(pid); if (!p) continue; adopter(p, v[0], brått, v[3]); p.d.fin = v[2] / 100; for (let i = (p.unger ||= []).length; i < (n[pid] || 0); i++) if (brått) unge(p, i); } };
  const unge = (p, i) => { const u = F.ny(7, { x: p.hx - (.75 + i * .5) * DS * (i % 2 ? -1 : 1), z: p.hz + .55 * DS, str: DS * .5, farge: halsband(p.nr) }); u.modus = 'glad'; (p.unger ||= []).push(u); u.gjor('hopp', { hoyde: 1.2 }); k.sprut(V3(u.x, .4, u.z), 24, { farger: ['#ffffff', '#ffb3c6', '#ffe28a'], fart: 3, opp: 3.4, liv: .9, tyngde: 8, str: .14, glod: 1.3 }); };

  // Tallene som flyr opp når noen mister eller får
  function tall(p, sum) { if (!sum || tekster.length > 7) return; const s = k.skilt([(sum > 0 ? '+' : '−') + k.nb(Math.abs(sum))], sum > 0), o = p.d || p.a.sk.pos; s.userData.b = s.scale.clone(); s.position.set(o.x, 1.2 * DS, o.z + .9); G.add(s); tekster.push({ s, t: 0, y: 1.1 * DS }); }
  function stegTekst(dt) { tekster = tekster.filter(q => { q.t += dt; const u = q.t / 1.5; if (u >= 1) { G.remove(q.s); q.s.material.map?.dispose(); q.s.material.dispose(); return false; } q.s.position.y = q.y + u * .9; const g = sprett(Math.min(1, u * 4)) * (1 - Math.max(0, (u - .8) / .2)); q.s.scale.set(q.s.userData.b.x * g * 1.15, q.s.userData.b.y * g * 1.15, 1); return true; }); }

  // --- Aktene ---
  const P = pid => pl.get(pid), om = (s, f) => venter.push({ t: k.tid + s, f }), hjem = p => { if (!p?.d) return; p.ute = false; p.d.til(p.hx, p.hz, 11, () => { p.d.hvil = MOT_KAMERA; }); };
  function kamPaa(x, z, vidde, treg = 3.4) { k.kamera([x * .84 + (x > 0 ? -1 : 1) * 1.1, 3.1 + vidde * .2, z + 7.7 + vidde * 1.1], [x, 1.85, z - .6], 37, treg); }
  function spillAkt(a, u0) {
    const D = a.D / 1000, treff = Math.max(.05, D * TREFF - u0), flytt = R > 1 || a.t === 's'; truffet = false; for (const p of pl.values()) { if (p.d && (p.d.modus === 'vakt' || p.d.modus === 'sov')) p.d.modus = 'staa'; p.d && (p.d.blikk = null); if (p.ute) hjem(p); }
    if (a.t === 'z') { for (const p of pl.values()) if (p.d) p.d.modus = 'vakt'; kamHele(2); return; }
    if (a.t === 'x') { kamHele(2.4); a.l.slice(0, 16).forEach((q, i) => enkel(q, D, treff + i % 5 * .06, false)); om(treff, () => { k.rist(.7); for (const q of a.l) virkning(q); }); return; }
    if (a.t === 'k') { const l = a.l.map(([pid, n]) => [P(pid), n]).filter(x => x[0]?.d); l.length === 1 ? kamPaa(l[0][0].hx, l[0][0].hz, 0) : kamHele(2.4); om(treff, () => l.forEach(([p, n]) => { unge(p, p.unger?.length || 0); p.d.modus = 'glad'; om(1.4, () => { p.d.modus = 'staa'; }); tall(p, n); p.a.sk.modus = 'jubel'; p.jub = k.tid + 1.5; })); return; }
    if (a.k === 'innsjo') { const p = P(a.p); if (!p?.d) return; p.ute = true; p.d.til(0, scenen.z, 12, () => { p.d.hvil = 0; }); k.kamera([-2.4, 3.4, scenen.z + 9.2], [0, 1.3, scenen.z - 2.6], 42, 3); om(Math.max(.05, treff - .75), () => { p.d.gjor('tiss', { til: V3(p.d.x - 1.2 * DS, 0, p.d.z + 1.9 * DS), varer: D * .5, kraft: 2.2 }); F.dam(p.d.x - .4, 0, p.d.z + .8, 3.4 * DS); F.dam(p.d.x - 2, 0, p.d.z - .4, 2.2 * DS); }); om(treff, () => { virkning(a); k.rist(.5); for (const [o] of a.l) { const q = P(o); if (!q?.d) continue; F.dam(q.hx, 0, q.hz, 1.0 * DS); k.sprut(V3(q.hx, .3, q.hz), 14, { farger: ['#fff06a', '#ffffff'], fart: 3.5, opp: 6, liv: 1, tyngde: 12, str: .16, glod: 1.1 }); } }); om(D * .9 - u0, () => hjem(p)); return; }
    const p = P(a.p), o = P(a.o); if (!p?.d || !o?.d) return; let tx = o.hx, tz = o.hz; if (flytt) { tx = .7; tz = scenen.z; o.ute = true; o.d.til(tx, tz, 13, () => { o.d.hvil = MOT_KAMERA; }); } kamPaa(flytt ? 0 : (tx * .8 + p.hx * .2), tz, flytt ? .4 : .8);
    enkel(a, D, treff, flytt, tx, tz); om(treff, () => { k.rist(a.t === 't' ? .15 : .45); virkning(a); }); om(Math.max(treff + .5, D * .86 - u0), () => { hjem(p); if (flytt) hjem(o); });
  }
  // Ett dyr går løs på et annet. Siden det kommer fra, er den som er nærmest hjemmet.
  function enkel(a, D, treff, flytt, tx, tz) {
    const p = P(a.p), o = P(a.o); if (!p?.d) return; if (a.l) { p.d.gjor('tiss', { til: V3(p.hx, 0, p.hz + 1.4 * DS), varer: D * .5, kraft: 1.8 }); return; } if (!o?.d) return; tx ??= o.hx; tz ??= o.hz; const s = flytt || p.hx < tx ? -1 : 1, d = p.d, q = o.d; p.ute = true;
    if (a.t === 's') { d.til(tx - 1.7 * DS, tz, 15); om(treff * .62, () => { d.synlig = q.synlig = false; F.sky(tx - .8 * DS, 0, tz, Math.max(.5, treff * .75), 1.25 * DS); }); om(treff, () => { d.synlig = q.synlig = true; d.modus = 'stolt'; q.gjor('fall'); om(.9, () => { d.modus = 'staa'; }); }); return; }
    if (a.t === 't') { // still deg ved siden av med rumpa til, og løft på beinet
      if (a.k === 'blaut') q.modus = 'vakt'; const x = tx + s * 1.55 * DS, z = tz + .5 * DS; d.til(x, z, 14, () => { d.hvil = a.k === 'stank' ? (s < 0 ? Math.PI : 0) : (s < 0 ? -.5 : Math.PI + .5) + Math.PI * (s < 0 ? 0 : 0); }); om(Math.max(.05, treff - .55), () => { d.gjor('tiss', { til: a.k === 'bom' ? V3(tx, .1, tz) : q, varer: Math.max(1.2, D * .52), kraft: a.k === 'stank' ? 1.5 : 1 }); }); return;
    }
    if (a.k === 'bitt' || a.k === 'snek') q.modus = 'vakt'; if (a.k === 'sover') q.modus = 'sov'; if (a.k === 'midt') q.gjor('tiss', { til: V3(tx + 1.2 * DS, 0, tz + 1.4 * DS), varer: treff + .5 }); if (a.k === 'snek') q.vri = -s * .7;
    d.til(tx + s * 1.5 * DS, tz + .12, a.k === 'sover' || a.k === 'snek' ? 6.5 : 15, () => { d.hvil = s < 0 ? 0 : Math.PI; }); om(Math.max(.05, treff - .30), () => { d.gjor('bitt', { varer: .85 }); if (a.k === 'bitt') q.hvil = s < 0 ? Math.PI : 0; }); om(treff + .1, () => { q.vri = 0; });
  }
  // Det som skjer i selve smellet
  function virkning(a) {
    const p = P(a.p), o = P(a.o); if (a.k === 'innsjo') { let fikk = 0; for (const [q, n] of a.l) { const x = P(q); if (!x?.d) continue; x.d.vaat = 1; x.d.gjor(DYR[x.d.d].id === 'gris' ? 'hopp' : 'sjokk'); fikk += n; if (n > 0) k.mynter(V3(x.sx, .5, x.sz), V3(p.sx, .7, p.sz), 4, { hoyde: 2.4 }); om(1.1 + Math.random() * .5, () => x.d.gjor('rist')); } p && tall(p, fikk); return; }
    if (!p?.d || !o?.d) return; const d = p.d, q = o.d, n = a.n || 0, pos = q.punkt('midt').clone();
    if (a.k === 'bom') { q.gjor('hopp', { hoyde: 2.4 }); d.gjor('fall'); return; }
    if (n > 0) { k.mynter(V3(o.sx, .5, o.sz), V3(p.sx, .7, p.sz), klem(Math.ceil(n / 22), 6, 26), { hoyde: 2.6 }); tall(o, -n); om(.45, () => tall(p, n)); } else if (n < 0) { k.mynter(V3(p.sx, .5, p.sz), V3(o.sx, .7, o.sz), klem(Math.ceil(-n / 22), 6, 26), { hoyde: 2.6 }); tall(p, n); om(.45, () => tall(o, -n)); }
    if (a.t === 't') { F.dam(q.x, 0, q.z + .1, 1.15 * DS); if (a.k === 'gris') { q.modus = 'glad'; om(1.3, () => { q.modus = 'staa'; }); o.a.sk.modus = 'jubel'; } else { q.vaat = 1; q.gjor('sjokk'); o.a.sk.modus = 'trist'; om(.85, () => { q.modus = 'staa'; q.gjor('rist', { varer: 1 }); }); } o.jub = k.tid + 2; return; }
    k.sprut(pos, 26, { farger: ['#ffffff', '#ffd257', DYR[q.d].farge], fart: 5, opp: 3.4, liv: .8, tyngde: 9, str: .17, glod: 1.2 });
    if (a.k === 'bitt') { q.gjor('bitt'); d.gjor('sjokk'); p.a.sk.modus = 'trist'; o.a.sk.modus = 'jubel'; } else if (a.k === 'pigg') { d.gjor('sjokk'); q.gjor('rist'); for (let i = 0; i < 2; i++) k.sprut(pos, 14, { farger: ['#4c3423', '#dcb997'], fart: 7, opp: 2, liv: .7, tyngde: 8, str: .12, glod: 1 }); } else if (a.t !== 's') { q.modus = 'staa'; q.gjor(a.k === 'midt' ? 'fall' : 'sjokk'); om(.6, () => { d.modus = 'glad'; om(.8, () => { d.modus = 'staa'; }); }); o.a.sk.modus = 'trist'; p.a.sk.modus = 'jubel'; }
    p.jub = o.jub = k.tid + 2.2;
  }

  function stegTing() {
    skaaler.count = haug.count = 0; for (const g of gaver) if (g) g[0].count = g[1].count = 0; const topp = Math.max(900, ...[...pl.values()].map(p => p.tall ?? 0));
    for (const p of pl.values()) {
      if (!k.spillere.has(p.a.p.pid)) continue; const s = DS * .82, i = skaaler.count++; O.rotation.set(0, 0, 0); O.position.set(p.sx, 0, p.sz); O.scale.setScalar(s); O.updateMatrix(); skaaler.setMatrixAt(i, O.matrix); p.fyll = k.mot(p.fyll ?? 0, klem((p.tall ?? 500) / topp, .02, 1), k.dt || .016, 5);
      O.position.y = .30 * s; O.scale.set(s * .92, s * (.15 + 1.5 * p.fyll), s * .92); O.updateMatrix(); haug.setMatrixAt(haug.count++, O.matrix);
      const g = gaver[p.gave]; if (g && p.apen < 1) { const u = p.apen, z = .42 * DS * (1 - klem((u - .75) * 4)), v = p.d ? 0 : Math.max(0, Math.sin(k.tid * 2.2 + p.nr * 1.7) - .8) * 1.2; if (z > .01) { O.position.set(p.hx, z * .9 * 0, p.hz - .1); O.rotation.set(0, p.nr, Math.sin(k.tid * 38) * .05 * v); O.scale.set(z, z * (1 + v * .06), z); O.updateMatrix(); g[0].setMatrixAt(g[0].count++, O.matrix); O.position.y = 2.5 * z + u * 3.2 * Math.sin(Math.min(1, u * 1.2) * Math.PI); O.position.x += u * 1.6; O.rotation.z = u * 5; O.updateMatrix(); g[1].setMatrixAt(g[1].count++, O.matrix); } }
    }
    for (const i of [skaaler, haug, ...gaver.flat()]) if (i) i.instanceMatrix.needsUpdate = true;
  }
  const settTall = (b, D) => { for (const [pid, n] of Object.entries(b || {})) { const p = P(pid); if (p) { p.tall = n; p.a.linjer = D ? (D[pid] ? [p.a.p.navn, kjeledyrnavn(D[pid])] : [p.a.p.navn]) : [p.a.p.navn, k.nb(n)]; } } };
  const start = () => { plassering(); for (const a of k.liste()) { a.sk.modus = 'ro'; a.visSkilt = true; } };
  return {
    lys: { himmel: 1.05, front: 1.25 },
    spor(S, skifte) { start(); alleDyr(S, !skifte); kamHele(); if (!skifte) k.klippTil(); },
    ramme(x, S) {
      m = x; if (pl.size !== k.spillere.size) plassering(); alleDyr(S, false); settTall(x.b, x.f === 'adopter' && S.spor.lek.dyr);
      if (x.f === 'valg') { if (akt !== 'v' + x.r) { akt = 'v' + x.r; venter.length = 0; F.tork(); kamHele(1.8); for (const p of pl.values()) { p.ute = false; p.a.sk.modus = 'ro'; if (p.d) { p.d.modus = 'staa'; p.d.synlig = true; hjem(p); } } } for (const p of pl.values()) if (p.d && !p.d.mal) p.d.modus = x.klar.includes(p.a.p.pid) ? 'sitt' : 'staa'; }
      if (x.f === 'slag') { const n = x.r + ':' + x.i; if (akt !== n) { akt = n; venter.length = 0; for (const p of pl.values()) if (p.d) { p.d.synlig = true; p.d.vri = 0; if (p.d.modus === 'sitt') p.d.modus = 'staa'; } spillAkt(x.a, x.u / 1000); } }
    },
    steg(dt, tid) {
      k.dt = dt; for (let i = venter.length - 1; i >= 0; i--) if (tid >= venter[i].t) { const [q] = venter.splice(i, 1); q.f(); }
      for (const p of pl.values()) { if (p.d && p.apen < 1) p.apen = Math.min(1, p.apen + dt / .9); if (p.jub && tid > p.jub) { p.jub = 0; if (!slutt) p.a.sk.modus = 'ro'; } if (p.d) p.d.vaat = Math.max(0, p.d.vaat - dt * .05); if (p.unger) p.unger.forEach((u, i) => { if (!u.mal && Math.random() < dt * .25) u.til(p.hx + (Math.random() - .5) * 2.2 * DS, p.hz + (.3 + Math.random() * .6) * DS, 3); }); }
      if (slutt?.d && !slutt.d.akt && tid > slutt.t) { slutt.t = tid + 1.5; slutt.d.gjor(Math.random() < .5 ? 'brol' : 'hopp'); }
      F.steg(dt, tid); stegTing(); stegTekst(dt);
    },
    fasit(S, skifte) {
      if (!pl.size) start(); venter.length = 0; alleDyr(S, true); F.tork(); const f = S.fasit, pluss = Object.fromEntries(f.rekke.map(x => [x[0], x[2]])), v = f.rekke[0] && P(f.rekke[0][0]); settTall(Object.fromEntries(f.rekke.map(x => [x[0], x[1]]))); for (const p of pl.values()) { p.apen = 1; if (p.d) { p.d.synlig = true; p.d.vri = 0; hjem(p); p.d.modus = p === v ? 'stolt' : (pluss[p.a.p.pid] || 0) > 500 ? 'glad' : 'trist'; } p.a.linjer = null; p.a.visSkilt = p === v || Math.abs(p.a.sk.mal.x + 2.4) > 2.1; p.a.sk.modus = p === v ? 'jubel' : (pluss[p.a.p.pid] || 0) > 500 ? 'klapp' : 'trist'; p.jub = 0; }
      if (!v?.d) return kamHele(); const z = scenen.z + .4, tr = deler.dyr_trone; slutt = { d: v.d, t: k.tid + 1.2 }; v.ute = true; if (tr) { const x = new T.Mesh(tr, mat); x.position.set(0, 0, z); x.castShadow = x.receiveShadow = true; x.scale.setScalar(1.05); G.add(x); }
      v.d.til(0, z, 13, () => { v.d.hvil = MOT_KAMERA; }); if (tr) om(.5, () => { v.d.y = tr.boundingBox ? Math.min(1.05, tr.boundingBox.max.y) : .98; v.d.gjor('hopp', { hoyde: 1.4 }); }); v.d.str = DS * 1.12; v.a.sk.mal.set(-2.1, 0, z - .7); v.a.sk.vend = .35; v.a.sk.fart = 9;
      k.kamera([1.6, 3.0, z + 8.4], [-.5, 1.75, z - .4], 38, 2.2); k.fest(1); om(1, () => { k.konfetti(V3(0, 1.6, z), 220); k.lysshow(4); });
    },
    rydd() { F.rydd(); },
  };
};
