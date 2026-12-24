// Dyretoget i 3D. Serveren har regien (m.pl og m.u), og alt som beveger seg, regnes ut fra hvor langt den er kommet.
// Togene står på perrongen til venstre mens alle velger. Så kjøres veiene én om gangen, og kameraet følger med ned i elva når ei bru ramler.
import { lagFlokk, MOT_KAMERA } from '../felles/dyr/flokk.js';
import { VEI, TUNNEL, IS, TRE, GULL, togfarge, naaVei, innNr, vekta, kr, tegnBru } from './bane.js';
import lagJuvet, { X0, Z0, HALV, VANN, sporY, sporZ } from './juvet.js';
import lagBru from './bru.js';

export default (k, S) => {
  const { T, V3, mat, deler: D, del, smelt, klem, mot, sprett } = k, G = k.gruppe, J = lagJuvet(k), { boks, kule, ror } = J, PI = Math.PI, N = S.spillere.length, maks = N + 1, F = lagFlokk(k, { maks: N + 4 }), ut3 = u => 1 - (1 - klem(u)) ** 3, bue = u => Math.sin(klem(u) * PI);
  const lys = { himmel: .36, mane: 1.25, front: .34, varm: 210, kant: 2.7, varmFarge: '#ffb058', varmPos: [X0 - 14, 7, Z0 + 9], miljo: .42 }, kam = (p, l, fov, treg) => k.kamera([X0 + p[0], p[1], Z0 + p[2]], [X0 + l[0], l[1], Z0 + l[2]], fov, treg);
  const inst = (g, n, farge, skygge = true) => { const o = new T.InstancedMesh(g, mat, n); o.frustumCulled = false; o.castShadow = o.receiveShadow = skygge; o.count = 0; o.instanceMatrix.setUsage(T.DynamicDrawUsage); if (farge) o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); G.add(o); return o; }, skriv = (I, M, c) => { if (I.count >= I.instanceMatrix.count) return; const i = I.count++; M.toArray(I.instanceMatrix.array, i * 16); if (c) c.toArray(I.instanceColor.array, i * 3); };

  // --- Toget: det som har spillerens farge, er hvitt i modellen og farges per tog ---
  const lokG = D.tog_lok || smelt([boks(2.1, .16, .86, '#3a2f63', [0, .42, 0]), ror(.13, .10, .5, '#ffc93c', [.72, 1.32, 0]), ror(.2, .14, .16, '#ffd257', [.72, 1.6, 0]), ror(.39, .39, .08, '#ffc93c', [1.06, .82, 0], [0, 0, PI / 2]), kule(.13, '#fff3c0', [1.12, .86, 0], 1, 1.6), boks(.3, .26, .8, '#e3203a', [1.12, .36, 0], [0, 0, .5]), kule(.13, '#ffc93c', [.34, 1.22, 0])]), lokF = D.tog_lokfarge || smelt([ror(.38, .38, 1.02, '#ffffff', [.54, .82, 0], [0, 0, PI / 2], 1, 18), boks(1.02, .62, .1, '#ffffff', [-.5, .8, .44]), boks(1.02, .62, .1, '#ffffff', [-.5, .8, -.44]), boks(.1, .62, .9, '#ffffff', [-.98, .8, 0]), boks(.1, .7, .9, '#ffffff', [0, .82, 0])]);
  const vognG = D.tog_vogn || smelt([boks(1.5, .14, .8, '#3a2f63', [0, .42, 0]), boks(.5, .5, .5, '#e3203a', [-.32, .95, .1]), boks(.54, .1, .16, '#ffd257', [-.32, .95, .1]), boks(.42, .62, .42, '#2fae5a', [.28, 1, -.12]), boks(.46, .1, .14, '#ffffff', [.28, 1, -.12]), kule(.24, '#ffd257', [.1, 1.05, .22])]), vognF = D.tog_vognfarge || smelt([boks(1.5, .34, .08, '#ffffff', [0, .66, .4]), boks(1.5, .34, .08, '#ffffff', [0, .66, -.4]), boks(.08, .34, .84, '#ffffff', [.72, .66, 0]), boks(.08, .34, .84, '#ffffff', [-.72, .66, 0])]);
  const hjulG = D.tog_hjul || smelt([-1, 1].flatMap(s => [ror(.27, .27, .09, '#e3203a', [0, 0, s * .47], [PI / 2, 0, 0], 1, 16), ror(.09, .09, .12, '#ffc93c', [0, 0, s * .48], [PI / 2, 0, 0], 1, 10), boks(.44, .07, .1, '#ffc93c', [0, 0, s * .485]), boks(.07, .44, .1, '#ffc93c', [0, 0, s * .485])]));
  const I = { lok: inst(lokG, maks), lokF: inst(lokF, maks, true), vogn: inst(vognG, maks), vognF: inst(vognF, maks, true), hjul: inst(hjulG, maks * 5), royk: inst(D.tog_puff || del(new T.IcosahedronGeometry(1, 2), '#f6f2ff'), 150, false, false), flak: inst(J.flakG, maks, false), spor: inst(smelt([...[-.42, .42].map(z => del(new T.BoxGeometry(4.5, .09, .08), '#99a2c6', [-.95, -.05, z])), ...[0, 1, 2, 3, 4, 5, 6].map(i => del(new T.BoxGeometry(.28, .09, 1.24), '#8a5a34', [-2.92 + i * .66, -.12, 0]))]), maks, false, false), lampe: inst(del(new T.SphereGeometry(.16, 10, 8), '#7dffb0', [0, 0, 0], 1, undefined, 1.9), maks, false, false) };
  for (const n of ['lok', 'vogn', 'hjul']) I[n].castShadow = false; // karet, kjelen og dyret kaster skyggen, og det holder
  const M1 = new T.Matrix4(), M2 = new T.Matrix4(), M3 = new T.Matrix4(), va = V3(0, 0, 0), vb = V3(0, 0, 0);

  // --- Bruene og skiltene ---
  const bru = [null, ...[IS, TRE, GULL].map(v => lagBru(k, J, v))], skilt = [0, 1, 2, 3].map(i => { const c = document.createElement('canvas'); c.width = 640; c.height = 344; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const o = new T.Mesh(new T.PlaneGeometry(5.5, 2.96), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false })); o.layers.set(1); o.renderOrder = 4 - i; G.add(o); const r = new T.Mesh(D.tog_skilt || smelt([boks(5.9, 3.34, .22, '#8a4f22', [0, 0, -.16], undefined, 1, .1), boks(.26, 2.6, .26, '#6b3a18', [-2, -2.2, -.2]), boks(.26, 2.6, .26, '#6b3a18', [2, -2.2, -.2]), kule(1, '#f4f8ff', [0, 1.72, -.14], [2.9, .2, .3])]), mat); r.castShadow = true; G.add(r); return { o, r, c, t, n: '', snu: 0 }; });
  const rund = (c, x, y, b, h, r) => { c.beginPath(); c.roundRect(x, y, b, h, r); };
  function tegnSkilt(i, [v, tak], { tis = false, last = -1, her = false } = {}) {
    const s = skilt[i], n = [v, tak, tis, last, her].join('|'); if (s.n === n) return; if (s.n && s.tis !== tis) s.snu = 1; s.tis = tis; s.n = n; const c = s.c.getContext('2d'), V = VEI[i], g = c.createLinearGradient(0, 0, 0, 344), for_ = last > tak; c.clearRect(0, 0, 640, 344); g.addColorStop(0, tis ? '#fff27a' : V.lys); g.addColorStop(.35, tis ? '#ffd91c' : V.farge); g.addColorStop(1, tis ? '#c79400' : V.mork); rund(c, 5, 5, 630, 334, 44); c.fillStyle = g; c.fill(); c.lineWidth = 10; c.strokeStyle = her ? '#ffffff' : '#fff3d0'; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; tegnBru(c, 158, 112, 3.3, i); c.lineJoin = 'round'; c.font = '400 158px "Titan One",sans-serif'; c.lineWidth = 16; c.strokeStyle = '#1b1035'; c.strokeText(kr(v), 440, 116); c.fillStyle = '#fff'; c.fillText(kr(v), 440, 116);
    rund(c, 34, 208, 572, 104, 52); c.fillStyle = for_ ? '#d8203a' : '#150d33'; c.fill(); c.fillStyle = tis && !for_ ? '#ffe23a' : '#fff'; c.font = '400 76px "Titan One",sans-serif'; c.fillText(!i ? 'Alltid trygg' : last >= 0 ? `${last} av ${tak}` : `Tåler ${tak} tog`, 320, 264); s.t.needsUpdate = true;
  }

  // --- Lappene over togene og tallene som flyr opp ---
  let tall = []; const nyLapp = (linjer, gull) => { const s = k.skilt(linjer, gull); s.material.depthTest = false; G.add(s); return s; }, kast = s => { G.remove(s); s.material.map?.dispose(); s.material.dispose(); }, lappStr = (s, f = 1) => { const c = s.userData, a = k.bilde?.p ? s.position.distanceTo(k.bilde.p) : 20, g = klem(a / 21, .5, 2) * f; s.scale.set(c.w / 84 * .5 * g, c.h / 84 * .5 * g, 1); };
  function fly(pos, tekst, gull) { const s = nyLapp([tekst], gull); s.position.copy(pos); s.renderOrder = 9; tall.push({ s, t: 0, y: pos.y }); }

  // --- Ett tog per spiller ---
  const tog = new Map(); let m = null, U = 0, bygg = 9, gjort = {}, kull = [], F0 = null, st = '', S_ = S;
  const synk = S => { S.spillere.forEach((p, nr) => { let q = tog.get(p.pid); if (!q) { tog.set(p.pid, q = { pid: p.pid, O: new T.Object3D(), f: new T.Color(togfarge(S, p.pid)), hj: 0, s: 1, pop: 0, lapp: null, d: null, klar: 0, ro: Math.random() * 6 }); q.O.rotation.order = 'YZX'; } q.nr = nr; if (q.navn !== p.navn) { q.navn = p.navn; if (q.lapp) kast(q.lapp); q.lapp = nyLapp([p.navn]); } }); for (const [pid, q] of tog) if (!S.spillere.some(p => p.pid === pid)) { if (q.d) F.fjern(q.d); kast(q.lapp); tog.delete(pid); } };
  function dyrene(S, brått) { const L = S.fasit?.dyr || S.spor?.lek?.dyr || {}; for (const [pid, v] of Object.entries(L)) { const q = tog.get(pid); if (!q || !v) continue; if (q.d && q.d.d !== v[0]) { F.fjern(q.d); q.d = null; } if (!q.d) { q.d = F.ny(v[0], { str: .84, sp: v[3] }); q.ny = brått ? 0 : 1; if (!brått) q.pop = 1; } q.fin = v[2] / 100; } }
  // Perrongen: rader som trapper seg ned mot kameraet
  const oppsett = n => { const R = n <= 4 ? 1 : n <= 9 ? 2 : n <= 18 ? 3 : n <= 28 ? 4 : 5, per = Math.ceil(n / R), vogn = n <= 12, s = Math.min(1, 13.6 / per / (vogn ? 3.8 : 2.35), n > 24 ? .66 : n > 12 ? .8 : 1); return { R, per, vogn, s }; };
  const plass = (i, n) => { const A = oppsett(n), r = i / A.per | 0, ant = Math.min(A.per, n - r * A.per), b = 13.6 / A.per, z = (A.R < 3 ? 3.5 : 2.8) + (A.R - 1 - r) * Math.max(1.75, 2.65 * A.s); return { x: -15.4 + (i % A.per - (ant - 1) / 2) * b + (A.vogn ? .75 * A.s : 0) + (A.R > 1 && r % 2 ? .3 * b : 0), y: -.42 - Math.max(0, z - 2) * .2, z, s: A.s, vogn: A.vogn }; };
  const sporet = (j, M, sB) => { const vogn = M <= 6 && N <= 24, s = Math.min(sB, (24 / Math.max(M, 1) - .12) / (vogn ? 3.95 : 2.35)); return { x: M === 1 ? .7 : 6.2 - 12 * (j + .5) / M + (vogn ? .8 * s : 0), z: j % 2 ? -.8 : .8, s, vogn }; };
  const fallt = (x, f) => Math.max(0, f - .10 - Math.abs(x) * .035), dybde = u => { const a = Math.min(u, .34), b = Math.max(0, u - .34); return a * a * 2.4 + b * 1.6 + 12 * b * b; }; // først knekker den sakte, så går det fort
  const flakPlass = (j, M, i) => { const per = Math.min(M, M > 12 ? 7 : 5), r = j / per | 0, ant = Math.min(per, M - r * per); return { x: (j % per - (ant - 1) / 2) * Math.min(3, 11.4 / Math.max(ant, 1)), z: sporZ(i) + 3.4 - r * 2.1, s: klem(11.4 / per / 2.5, .5, 1.05) }; };

  const om = (n, fn) => { if (gjort[n]) return; gjort[n] = 1; fn(); };
  function nyFase(m) {
    const f = m.f + m.r; if (f === st) return; st = f; if (m.f === 'velg') { bygg = 0; gjort = {}; kull.forEach(d => { F.fjern(d); kast(d.lapp); }); kull = []; F.tork(); for (const q of tog.values()) { q.pop = 1; q.bort = false; if (q.d) { q.d.modus = 'sitt'; q.d.akt = null; } } k.stemning('vanlig'); } if (m.f === 'kryss') { U = m.u || 0; gjort = {}; }
  }
  // Hendelsene i en kryssing, hver av dem bare én gang
  function regi(q, dt) {
    const { i, R, u } = q, sp = m.ve[i][2], y = sporY(sp), z = sporZ(sp), n = R.tog.length, W = (x, h, d = 0) => V3(X0 + x, y + h, Z0 + z + d);
    if (q.tiss && u < q.tiss) om('tiss' + i, () => { R.kull.slice(0, 3).forEach(([p], j) => { const v = S_.spor?.lek?.dyr?.[p]; if (!v) return; const x = .6 + (j - (Math.min(3, R.kull.length) - 1) / 2) * 3, d = F.ny(v[0], { x: X0 + x, y, z: Z0 + z + .1, str: 1.25, vend: .5, farge: togfarge(S_, p), sp: v[3] }); d.fin = v[2] / 100; d.gjor('hopp', { hoyde: .9, saa: () => d.gjor('tiss', { til: V3(X0 + x - 1.5, y + .1, Z0 + z + 1), varer: 1.05, kraft: 1.5, naar: () => F.dam(X0 + x - 1.4, y + .1, Z0 + z + .9, 1.5) }) }); d.lapp = nyLapp([tog.get(p)?.navn || '']); kull.push(d); k.sprut(W(x, .6, 0), 20, { farger: ['#ffffff', '#ffe23a'], fart: 3, opp: 3, liv: .7, tyngde: 8, str: .15, glod: 1.2 }); }); });
    if (q.tiss && u > q.tiss - 60) om('tissb' + i, () => { for (const d of kull) { k.sprut(V3(d.x, d.y + .6, d.z), 18, { farger: ['#ffffff', '#cfe0ff'], fart: 3, opp: 2, liv: .6, tyngde: 4, str: .2 }); F.fjern(d); kast(d.lapp); } kull = []; });
    if (i !== TUNNEL && n && u > q.full - 100) om('knirk' + i, () => { k.stemning('spenn'); });
    if (i !== TUNNEL && n && u > q.full && u < q.dom && Math.random() < dt * 14) { const x = (Math.random() - .5) * 11; k.sprut(W(x, -.2, 1.3), 3, { farger: i === IS ? ['#ffffff', '#bfeaff'] : i === TRE ? ['#c98a4b', '#ffd9a0'] : ['#ffe58a', '#ffd24a'], fart: 1.2, opp: .6, liv: .9, tyngde: 12, str: .12 }); }
    if (R.snu.length && u > q.dom - 900) om('stank' + i, () => { const a = tog.get(R.av); if (a) { va.setFromMatrixPosition(a.O.matrixWorld); for (let j = 0; j < 3; j++) k.sprut(va.clone().add(V3(-.4, 1.3, 0)), 26, { farger: ['#a9c94a', '#d6ef7a', '#7f9e2c'], fart: 2.6, opp: 1.6, liv: 1.6, tyngde: -1, str: .34, glod: 1.1 }); } for (const p of R.snu) tog.get(p)?.d?.gjor('sjokk'); });
    if (u > q.dom && n) om('dom' + i, () => {
      k.stemning('vanlig'); if (R.ok) {
        if (i) { k.slag(.3); k.sprut(W(0, 1.6), 40, { farger: ['#ffd257', '#ffffff', VEI[i].lys], fart: 6, opp: 5, liv: 1.1, tyngde: 9, str: .17, glod: 1.4 }); } R.tog.slice(0, 14).forEach(([p, hva, pp]) => { const a = tog.get(p); if (!a?.d || hva === 'snudd') return; a.gladTil = k.tid + 1.6; if (i) { const pos = V3(0, 0, 0).setFromMatrixPosition(a.O.matrixWorld); if (n <= 8) k.mynter(V3(X0 + 9.4, y + 2.6, Z0 + z - 1.4), pos.clone().add(V3(0, 1, 0)), klem(Math.round(pp / 30), 3, n > 4 ? 6 : 11), { tid: .5, hoyde: 2 }); fly(pos.add(V3(0, 3.1 * a.s, .2)), '+' + kr(pp), true); } });
        for (const [a, b] of R.stj.slice(0, 4)) { tog.get(b)?.d?.gjor('bitt'); tog.get(a)?.d?.gjor('sjokk'); }
      } else { k.rist(1.3); k.slag(.8); for (let x = -5; x <= 5; x += 2.5) k.sprut(W(x, -.2, .8), 16, { farger: i === IS ? ['#ffffff', '#bfeaff', '#7fd4ff'] : i === TRE ? ['#c98a4b', '#ffd9a0', '#7a451c'] : ['#ffe58a', '#ffd24a', '#c98a10'], fart: 5, opp: 4, liv: 1.3, tyngde: 14, str: .22, glod: i === GULL ? 1.25 : 1 }); for (const [p] of R.tog) tog.get(p)?.d?.gjor('sjokk', { varer: 1.2 }); }
    });
  }
  // Regner ut hvor ett tog er. Gir false når det ikke skal vises
  function still(q, info, dt, tid) {
    const { O } = q, d = q.d; q.losrevet = false; q.vogn = true;
    if (F0) { const nr = F0.rekke.findIndex(r => r[0] === q.pid), topp = nr >= 0 && nr < 3; if (topp) { O.position.set(X0 + [.5, -4.3, 5][nr], sporY(0) + .1, Z0 + sporZ(0) + (nr ? -.5 : .9)); O.rotation.set(0, -.42, 0); q.s = nr ? 1.12 : 1.5; q.vogn = false; } else { const p = plass(q.nr, tog.size); O.position.set(X0 + p.x, p.y, Z0 + p.z); O.rotation.set(0, -.22, 0); q.s = p.s; q.vogn = p.vogn; } q.fart = 0; q.royk = topp ? 1 : .3; q.lappPaa = false; q.glad = nr === 0; return true; }
    const her = info ? info.R.tog.findIndex(r => r[0] === q.pid) : -1, paa = her >= 0; q.glad = q.gladTil > tid; if (m?.f === 'kryss' || m?.f === 'slutt') { if (!paa) { if (q.bort) return false; } else q.bort = true; }
    if (!paa) { const p = plass(q.nr, tog.size); O.position.set(X0 + p.x, p.y + Math.abs(Math.sin(q.pop * 7)) * .5 * q.pop, Z0 + p.z); O.rotation.set(0, -.2, 0); q.s = p.s; q.vogn = p.vogn; q.fart = 0; q.royk = m?.f === 'velg' && m.klar.includes(q.pid) ? 1 : .35; q.lappPaa = tog.size <= 12 || m?.f !== 'velg'; return true; }
    const { i, R, u } = info, M = R.tog.length, [, hva, pp] = R.tog[her], sp = m.ve[i][2], y = sporY(sp), z = sporZ(sp), P = sporet(her, M, oppsett(tog.size).s), t0 = info.inn + her * innNr(i, M) - 300, a = (u - t0) / 1050; if (a < 0) return false; q.s = P.s; q.vogn = P.vogn; q.royk = 1; q.lappPaa = true; let x = P.x - (1 - ut3(a)) * 17, yy = y + .1, zz = z + P.z, ry = 0, rz = 0; const x0 = q.xx ?? x;
    if (i === TUNNEL) { x = -17 + 36 * klem((u - t0) / 2100); if (x > 18) return false; q.lappPaa = Math.abs(x) > 6; }
    else {
      const sig = bru[i].sig(x); if (Math.abs(x) < HALV) yy -= sig; if (hva === 'snudd' && u > info.dom - 900) { const b = (u - info.dom + 900) / 1000; x -= b < .25 ? 0 : 16 * (b - .25) ** 2; }
      else if (u > info.dom && R.ok) { const b = Math.max(0, (u - info.dom - 420 - her * 30) / 1000); x += 26 * b * b + 3 * b; if (x > 19) return false; }
      else if (u > info.dom) { // brua ramler
        const f = (u - info.dom) / 1000, v = fallt(P.x, f), sn = her % 2 ? 1 : -1; yy -= dybde(v); rz = sn * Math.min(2.6, v * v * 1.5); ry = sn * v * .5; x += sn * .5 * v; q.lappPaa = false; O.vekk = yy < VANN - 1.6;
        if (yy < VANN + .2) om('plask' + q.pid, () => { k.sprut(V3(X0 + x, VANN + .2, Z0 + zz), 34, { farger: ['#ffffff', '#bfe9ff', '#7fd0ff'], fart: 5.5, opp: 9, liv: 1.2, tyngde: 15, str: .28 }); k.rist(.35); });
        // Dyret spretter ut av toget, plasker uti og kommer opp på et flak
        if (d && v > .16) { q.losrevet = true; const fp = q.fp = flakPlass(her, M, sp), e = v - .16, lander = hva === 'beina' || hva === 'hang', T1 = 1.12, w = klem(e / T1), topp = y + 1.2; d.vri = 0;
          if (w < 1) { d.flytt(X0 + P.x - .4 + (fp.x - P.x + .4) * w, topp + 4.2 * w - (topp + 4.2 - VANN) * w * w, Z0 + z + P.z + (fp.z - P.z - z) * w); d.vend = d.hvil = -PI / 2 + (lander ? 0 : e * 5 * sn); q.fremme = 0; }
          else { const b = klem((e - T1 - (lander ? 0 : .22)) / .45), opp = lander ? VANN + .32 + bue(b) * .35 : VANN - 1.4 + 1.72 * Math.min(1, b * 1.6) + bue(b) * 1.1; d.flytt(X0 + fp.x, opp + (b >= 1 ? .05 * Math.sin(tid * 1.4 + her) : 0), Z0 + fp.z); d.vend = d.hvil = MOT_KAMERA + (her % 2 ? .3 : -.3); q.fremme = b;
            om('uti' + q.pid, () => { k.sprut(V3(X0 + fp.x, VANN + .2, Z0 + fp.z), lander ? 14 : 40, { farger: ['#ffffff', '#bfe9ff', '#7fd0ff'], fart: 4.5, opp: 8, liv: 1.1, tyngde: 15, str: .24 }); d.modus = hva === 'beina' ? 'stolt' : hva === 'hang' ? 'staa' : hva === 'bad' ? 'glad' : 'trist'; }); if (b >= 1) om('rist' + q.pid, () => { if (!lander) d.gjor('rist', { varer: 1.25 }); fly(V3(X0 + fp.x, VANN + 2.9 * fp.s, Z0 + fp.z), pp ? '+' + kr(pp) : '0', pp > 0); }); } }
      }
    }
    q.fart = dt ? Math.abs(x - x0) / dt : 0; q.xx = x; O.position.set(X0 + x, yy, Z0 + zz); O.rotation.set(0, ry, rz); return true;
  }

  function kamera(info) {
    const sv = Math.sin(k.tid * .22) * .5; if (F0) { kam([0 + sv, 4.1, 14.6], [.4, 1.9, 0], 41, 1.6); k.fokus(V3(X0, 1.6, Z0), { bredde: 9 }); return; }
    if (m?.f === 'kryss' && info) {
      const { i, R, u } = info, sp = m.ve[i][2], y = sporY(sp), z = sporZ(sp); if (info.del === 'tiss') kam([.2, y + 2.7, z + 9.6], [-.1, y + .9, z], 40, 3.4); else if (info.del === 'dom' && !R.ok && R.tog.length && u > info.dom + 820) { kam([1 + sv, VANN + 4.3, z + 14.6], [0, VANN + 1.5, z + 2], 42, 5); k.fokus(V3(X0, VANN + 1, Z0 + z + 3), { bredde: 7 }); return; } else if (i === TUNNEL) kam([3.3, y + 5.2, z + 17.8], [4.1, y + 1.5, z], 42, 3.6); else kam([1.4 + (info.del === 'full' ? .8 : 0), y + (info.del === 'full' ? 5 : 5.9), z + (info.del === 'full' ? 14.4 : 16.4)], [2.1, y + 1.3, z], 42, info.del === 'full' ? 1.2 : 3.6);
      k.fokus(V3(X0, y + 1, Z0 + z), { bredde: 9 }); return;
    }
    k.fokus(false); if (!m || m.f === 'adopt' || m.f === 'vis') { const A = oppsett(tog.size), midt = plass(0, tog.size).z / 2 + plass(tog.size - 1, tog.size).z / 2, d = Math.max(7.6 / (.384 * (k.aspekt || 1.78)), 7 + A.R * 1.2), n = m?.f === 'vis' ? .92 : 1; kam([-14.6 + sv, 1.6 + d * .24 + A.R * .3, midt + d * n], [-15.1, .55 - A.R * .12, midt - .6], 42, 1.2); } else kam([-3 + sv, 9.7, 31.5], [-2.1, 3.1, -6], 46, 1.9);
  }

  function steg(dt, tid, S) {
    S_ = S; U += dt * 1000; bygg += dt; for (const a of k.liste()) { a.skjul = true; a.visSkilt = false; } synk(S); const info = !F0 && m?.f === 'kryss' ? naaVei(m, U - m.u) : null; J.steg(tid); if (info) regi(info, dt); kamera(info);
    // Bruene: henger de, bygges de opp, eller ramler de?
    const ve = F0 ? F0.ve : m?.ve; for (const v of [IS, TRE, GULL]) { const b = bru[v]; if (!ve) { b.sett(3 - v, 0, 0, -1, 1); continue; } const sp = ve[v][2], her = info?.i === v, res = m?.pl?.[v], falt = !F0 && res && !res.ok && res.tog.length > 0 && (m.f === 'kryss' || m.f === 'slutt'), f = falt ? her ? (info.u - info.dom) / 1000 : info && info.i < v ? -1 : 60 : -1, last = her && info.del !== 'dom' ? vekta(info, S.spor.lek.dyr) : 0; b.last = mot(b.last || 0, her ? Math.min(1.6, last / Math.max(1, info.R.tak)) : 0, dt, 5); b.sett(sp, b.last * .36, her && info.del === 'full' ? .035 + .05 * klem((info.u - info.full) / 700) : 0, f, F0 ? 1 : klem((bygg - .1 - sp * .12) / .9), tid); }
    // Skiltene
    for (let i = 0; i < 4; i++) { const s = skilt[i]; s.o.visible = s.r.visible = !!ve && !F0; if (!ve || F0) continue; const sp = ve[i][2], her = info?.i === i, res = m.pl?.[i], tis = !!(i && res?.kull.length && (!her || info.u > info.tiss * .62)), last = her && i && info.del !== 'tiss' && res.tog.length ? vekta(info, S.spor.lek.dyr) : -1; tegnSkilt(i, [ve[i][0], i ? tis ? res.tak : res ? res.foer : ve[i][1] : 0], { tis, last, her }); s.snu = Math.max(0, s.snu - dt * 2.6); s.vis = mot(s.vis ?? 1, info && !her ? 0 : 1, dt, 9); const e = sprett(klem((bygg - .15 - sp * .12) / .5)) * (s.vis < .02 ? 0 : s.vis); s.o.position.set(X0 + (i ? 10.5 : 10.2), sporY(sp) + 2.3, Z0 + (i ? sporZ(sp) - 1.8 : -13.2)); s.o.rotation.y = -.2 + s.snu * PI * 2; s.o.scale.setScalar(Math.max(.001, e)); s.r.position.copy(s.o.position); s.r.rotation.copy(s.o.rotation); s.r.scale.copy(s.o.scale); s.o.renderOrder = 8 - sp; }
    // Togene
    for (const n in I) I[n].count = 0; for (const q of tog.values()) { const p = plass(q.nr, tog.size); M1.makeRotationY(-.2).scale(vb.set(p.s * (p.vogn ? 1 : .62), p.s, p.s)).setPosition(X0 + p.x + (p.vogn ? 0 : .2 * p.s), p.y, Z0 + p.z); skriv(I.spor, M1); }
    for (const q of tog.values()) {
      q.pop = Math.max(0, q.pop - dt * 1.6); q.O.vekk = false; if (!q.d) dyrene(S, false); const vis = still(q, info, dt, tid), d = q.d; if (d) { d.synlig = vis || q.losrevet; d.fin = q.fin || 0; } if (m?.f === 'velg' && m.klar.includes(q.pid)) { if (!q.klar) { q.klar = 1; q.gladTil = tid + 1.1; } } else q.klar = 0;
      if (!vis) { q.lapp.visible = false; q.xx = undefined; continue; } const O = q.O, s = q.s * (q.pop > .75 ? sprett((1 - q.pop) * 4) : 1); O.scale.setScalar(Math.max(.01, s)); O.updateMatrix(); O.matrixWorld.copy(O.matrix);
      if (!O.vekk) { q.hj -= (q.fart || 0) * dt / .27 / s; const c = q.f, hjul = (B, x) => { M2.makeRotationZ(q.hj).setPosition(x, .27, 0); skriv(I.hjul, M3.multiplyMatrices(B, M2)); }; skriv(I.lok, O.matrix); skriv(I.lokF, O.matrix, c); for (const x of [-.68, .1, .74]) hjul(O.matrix, x); if (q.vogn) { M1.makeTranslation(-1.98, 0, 0); if (q.losrevet) M1.makeRotationZ(O.rotation.z * -.5).setPosition(-1.98 - Math.abs(O.rotation.z) * .5, 0, 0); M1.premultiply(O.matrix); skriv(I.vogn, M1); skriv(I.vognF, M1, c); for (const x of [-.45, .45]) hjul(M1, x); }
        if (q.klar) { M2.makeScale(1.5, 1.5, 1.5).setPosition(1.14, .86, 0); skriv(I.lampe, M3.multiplyMatrices(O.matrix, M2)); }
        const np = q.royk > .6 ? N > 16 ? 2 : 4 : N > 16 ? 1 : 2; if (!q.losrevet) for (let j = 0; j < np; j++) { const v = (tid * (.7 + .4 * q.royk) + j / np + q.ro) % 1; va.set(.72, 1.66, 0).applyMatrix4(O.matrix); const r = (.10 + .26 * v) * s * (1 - v * v * v) * (.6 + .6 * q.royk); M2.makeScale(r, r, r).setPosition(va.x - v * (.35 + (q.fart || 0) * .10), va.y + v * 1.5 * s, va.z + .16 * Math.sin(j * 3 + q.ro + v * 4) * s); skriv(I.royk, M2); } }
      if (d) { if (q.losrevet) { d.feste = null; d.str = .84 * q.s * 1.35 * klem(q.fp.s, .6, 1); if ((q.fremme || 0) > 0) { const fp = q.fp; M2.makeScale(1.35 * fp.s, 1, 1.05 * fp.s).setPosition(X0 + fp.x, VANN + .10, Z0 + fp.z); skriv(I.flak, M2); } } else { q.fp = null; q.fremme = 0; d.feste = O; d.x = -.46; d.y = .50 + (q.ny ? Math.sin(q.pop * PI) * 1.8 : 0); d.z = 0; d.vend = d.hvil = 0; d.str = .84; d.mal = null; d.vri = d.akt || (q.fart || 0) > 4 ? -.35 : -.75 + .25 * Math.sin(tid * .8 + q.ro); d.modus = q.glad ? 'glad' : 'sitt'; } }
      const L = q.lapp; L.visible = !F0 && !!d && (q.losrevet ? (q.fremme || 0) >= 1 : q.lappPaa); if (L.visible) { if (q.losrevet) L.position.set(X0 + q.fp.x, VANN + 2.35 * q.fp.s, Z0 + q.fp.z); else L.position.set(O.position.x - .4 * s, O.position.y + 2.55 * s, O.position.z); lappStr(L, N > 12 ? .72 : .92); }
    }
    for (const d of kull) { d.lapp.position.set(d.x, d.y + 2.7, d.z); lappStr(d.lapp, 1); }
    for (const n in I) { I[n].visible = I[n].count > 0; I[n].instanceMatrix.needsUpdate = true; if (I[n].instanceColor) I[n].instanceColor.needsUpdate = true; } F.steg(dt, tid);
    tall = tall.filter(q => { q.t += dt; const u = q.t / 1.5; if (u >= 1) { kast(q.s); return false; } q.s.position.y = q.y + u * 1.1; lappStr(q.s, 1.25 * sprett(Math.min(1, u * 4)) * (1 - klem((u - .82) / .18))); return true; });
    if (F0) F0.lapper.forEach((s, i) => { const q = tog.get(F0.rekke[i][0]); if (q) { s.position.set(q.O.position.x, q.O.position.y + 2.7 * q.s, q.O.position.z); lappStr(s, i ? 1.05 : 1.35); } });
    const l = info ? [X0 + 2, sporY(m.ve[info.i][2]) + 6, Z0 + sporZ(m.ve[info.i][2]) + 8] : [X0 - 14, 7, Z0 + 10]; for (let i = 0; i < 3; i++) lys.varmPos[i] = mot(lys.varmPos[i], l[i], dt, 3);
  }
  synk(S); dyrene(S, true);
  return {
    lys, steg, spor(S, skifte) { synk(S); dyrene(S, skifte); if (skifte) { kamera(null); k.klippTil(); } },
    ramme(mm, S) { if (!mm?.f) return; m = mm; nyFase(m); if (m.f === 'kryss') { if (Math.abs(U - m.u) > 260) U = m.u; else U += (m.u - U) * .12; } },
    fasit(S) { synk(S); dyrene(S, true); if (F0) F0.lapper.forEach(kast); const r = S.fasit.rekke.filter(r => tog.has(r[0])); F0 = { rekke: r, ve: [[0, 0, 3], [0, 0, 1], [0, 0, 2], [0, 0, 0]], lapper: r.slice(0, 3).map(([p, n], i) => nyLapp([tog.get(p).navn, kr(n)], !i)) }; for (const q of tog.values()) { q.bort = false; if (q.d) q.d.akt = null; } kull.forEach(d => { F.fjern(d); kast(d.lapp); }); kull = []; F.tork(); kamera(null); k.klippTil(); k.stemning('fest'); k.konfetti?.(V3(X0, 5, Z0), 120); },
    rydd() { J.rydd(); F.rydd(); bru.forEach(b => b?.rydd()); for (const s of skilt) { s.t.dispose(); s.o.material.dispose(); s.o.geometry.dispose(); } for (const q of tog.values()) kast(q.lapp); tall.forEach(q => kast(q.s)); for (const a of k.liste()) { a.skjul = false; a.visSkilt = true; } k.fokus(null); },
  };
};
