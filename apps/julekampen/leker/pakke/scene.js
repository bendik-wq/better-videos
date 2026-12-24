// Regien i 3D: hvem som står hvor, pakkene som flyr, terningene, klokka som smeller og åpningen der hver pakke får sitt øyeblikk.
// Serveren bestemmer hvem som eier hva. Hver pakke har et sted den skal være, og flyr i bue dit når den skifter eier.
import { FARGER, TING, summen, TROST } from './regler.js';
import { lagStue, lagGenser, lagMaske, BORD } from './stue.js';
const X0 = 60, Z0 = 236, VARM = 70, TAU = Math.PI * 2, LOKK = [.56, .48, .33, .62, .82], LTYKK = [.17, .15, .13, .1, .2], HOY = [.75, .65, .47, .76, 1.04], VID = [.44, .49, .66, .36, .56];
const OYNE = [[.51, .35], [.55, .3], [.5, .35], [.48, .14], [.54, .33], [.48, .38], [.18, .4], [.55, .2], [.47, .32], [.42, .37], [.5, .35], [.49, .39], [.5, .35]]; // øynene på hver figur: høyde og dybde, så masken sitter
const OPP = { 1: [Math.PI / 2, 0], 2: [0, 0], 3: [0, -Math.PI / 2], 4: [0, Math.PI / 2], 5: [0, Math.PI], 6: [-Math.PI / 2, 0] }; // vrir terningen så tallet peker mot kameraet
const TOPP = { gull: .95, sjekk: 1, mynt: 1.05, solv: 1.05, genser: 1.05, gris: 1.05, sokk: 1.05, kull: 1.08, dobbel: 1.55, troll: 1.5 }, bra = i => TING[i].v > 0 || TING[i].x > 1;

export default (k, S) => {
  const { T, V3, mat, del, deler, klem, sprett, gruppe, nb } = k, med = S.spor.med, N = med.length, stor = N > 14, A = i => k.spillere.get(med[i]), W = (x, y, z) => V3(X0 + x, y, Z0 + z), D = n => deler['pakke_' + n]; gruppe.position.set(X0, 0, Z0);
  // Landsbyen gjemmes mens vi er inne i stua, og snøen skal være utenfor vinduet
  const gjemt = (gruppe.parent?.children || []).filter(o => o !== gruppe && o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh && o.geometry !== deler.mynt || (o.isPoints && (o.material.uniforms?.k || o.material.uniforms?.fest)) || (o.isMesh && (o.material === mat || o.material.emissiveMap)))); gjemt.forEach(o => { o.visible = false; });
  const { steg: stegStue, klokke, sprite, glo, straaler, lerret, mesh, mange } = lagStue(k, N, stor), ILDPOS = [X0 - 8, 2.4, Z0 - 4.6], LYS = { himmel: .62, mane: 2.9, front: .95, varm: VARM, kant: 2.2, varmFarge: '#ff8a3c', varmPos: ILDPOS };
  let m = { t: 0, f0: 0, f: 'ta', e: S.spor.lek.p.map(() => -1), v: [], h: [], i: {} }, tM = 0, fase = '', frys = false, visN = null, kamN = '', fokus = V3(0, 0, 0), vekt = 0, tyv = false, slutt = null, hjerte = 0;

  // ------------------------------------------------------------ hvor alle står
  const rader = stor ? Math.ceil(N / 14) : 1, per = Math.ceil(N / rader), vidde = stor ? 7.9 : Math.min(6.1, 1.25 * N), HEV = .42, luft = N > 1 ? 2 * vidde / Math.max(1, Math.min(N, per) - 1) : 5, FS = stor ? klem(luft / 1.55, .55, .85) : klem(luft / 1.6, .8, 1.16), PS = stor ? .5 : klem(luft / 2.5, .5, .92);
  const plass = med.map((_, i) => { const r = Math.floor(i / per), n = Math.min(per, N - r * per), j = i % per, x = (n > 1 ? j / (n - 1) * 2 - 1 : 0) * (vidde - (r % 2 ? luft / 2 : 0)), y = HEV + r * .82, z = -3.4 * Math.sqrt(1 - (.8 * x / 8) ** 2) - r * 1.25, v = Math.atan2(-x, 9), nx = Math.sin(v), nz = Math.cos(v); return { x, y, z, v, nx, nz, rx: nz, rz: -nx }; });
  const ut = (i, n, r, y = 0) => { const p = plass[i]; return [p.x + p.nx * n + p.rx * r, p.y + y, p.z + p.nz * n + p.rz * r]; }, ved = (i, n, r, y) => W(...ut(i, n, r, y));
  for (let r = 1; r < rader; r++) { // trappetrinn bak bordet når det er mange
    const s = new T.Shape(), M = 28, kant = (v, dz) => { const x = (v * 2 - 1) * 9.6; return [x, 3.4 * Math.sqrt(1 - (.8 * Math.min(8, Math.abs(x)) / 8) ** 2) + r * 1.25 + dz]; }; for (let i = 0; i <= M; i++) s[i ? 'lineTo' : 'moveTo'](...kant(i / M, -.72)); for (let i = M; i >= 0; i--) s.lineTo(...kant(i / M, 1.4)); const g = new T.ExtrudeGeometry(s, { depth: HEV + r * .82 - .05, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }).rotateX(-Math.PI / 2); mesh(del(g, r % 2 ? '#7a4320' : '#8e5228')); }
  const still = (a, modus, sek) => { a.sk.modus = modus; a.til = k.tid + sek; };
  function plasser(brått) { med.forEach((_, i) => { const a = A(i); if (!a) return; const p = plass[i]; a.sk.mal.set(X0 + p.x, p.y, Z0 + p.z); if (brått) { a.sk.pos.copy(a.sk.mal); a.sk.rot.rotation.y = p.v; } a.sk.vend = p.v; a.skala = FS; a.loft = !stor && N > 8 ? (i % 2) * .44 : 0; a.visSkilt = !stor; a.nr = i; }); }

  // ------------------------------------------------------------ pakkene
  const P = S.spor.lek.p.map(([f, c], g) => ({ g, f, c, x: 0, y: 6, z: 0, ry: 0, s: PS, e: -2, fly: null, vy: 0, trykk: 0, vri: 0, ri: 0, borte: false, sloyfe: 1, tilt: Math.sin(g * 7.3) * .06, kr: Math.sin(g * 4.7) })), HS = P.length > 14 ? .84 : .96;
  const former = [0, 1, 2, 3, 4].map(f => P.filter(p => p.f === f)), IM = former.map((l, f) => { if (!l.length) return null; const lag = (n, hva) => { const I = mange(D(n + f), l.length); l.forEach((p, i) => { p.ix = i; I.setColorAt(i, new T.Color(hva(FARGER[p.c]))); }); return I; }; return { p: lag('p', q => q.papir), b: lag('b', q => q.baand), l: lag('l', q => f === 3 ? '#f4f8ff' : q.papir), m: f === 3 ? null : lag('m', q => q.baand), s: f === 3 ? null : lag('s', q => q.baand) }; });
  // Haugen midt på bordet: de høye bakerst, de lave foran, og noen små oppå de flate lokkene. Alle ser ansiktene bak.
  { const n = P.length, flat = p => p.f !== 3, topp = P.filter(p => [1, 0, 2].includes(p.f)).sort((a, b) => a.kr - b.kr).slice(0, Math.max(1, Math.round(n * .27))), bunn = P.filter(p => !topp.includes(p)).sort((a, b) => [3, 4, 0, 1, 2].indexOf(a.f) - [3, 4, 0, 1, 2].indexOf(b.f)), nb = Math.ceil(bunn.length / 2);
    [bunn.slice(0, nb), bunn.slice(nb)].forEach((l, r) => { l.sort((a, b) => Math.sin(a.g * 5.1) - Math.sin(b.g * 5.1)); const w = l.map(p => VID[p.f] * HS * 2 + .1), W0 = w.reduce((a, x) => a + x, 0); let x = -W0 / 2 + (r ? .22 : -.1); l.forEach((p, i) => { p.hx = x + w[i] / 2; p.hz = (r ? .62 : -.58) + p.kr * .05; p.hry = p.f === 2 ? p.kr * .12 : p.kr * .34; x += w[i]; }); });
    const under = bunn.filter(flat).sort((a, b) => Math.abs(a.hx) - Math.abs(b.hx)); topp.forEach((p, i) => { const q = under[i % Math.max(1, under.length)]; p.paa = q && !q.har ? (q.har = p, q) : null; p.hx = q ? q.hx + p.kr * .06 : (i - 1) * 1.3; p.hz = q ? q.hz + (p.paa ? 0 : 1.1) : 0; p.hry = p.f === 2 ? p.kr * .3 : p.kr * .6; }); }
  const kol = med.map(() => [[], []]), hoydeAv = p => HOY[p.f] * p.s, flytt = (p, e) => { if (p.e >= 0) for (const q of kol[p.e]) { const i = q.indexOf(p); if (i >= 0) q.splice(i, 1); } p.e = e; if (e >= 0) { const K = kol[e], h = K.map(q => q.reduce((a, x) => a + HOY[x.f], 0)); K[h[0] <= h[1] ? 0 : 1].push(p); } };
  function maal(p) { // hvor pakka hører hjemme akkurat nå
    if (p.vis) return p.vis; if (p.e < 0) return { x: p.hx, y: p.paa?.e < 0 ? p.paa.y + HOY[p.paa.f] * HS : BORD.y, z: p.hz, ry: p.hry, s: HS, sq: p.har?.e < 0 ? .12 : 1 };
    const K = kol[p.e].map(q => q.filter(x => !x.borte && !x.vis)), s = K[1].includes(p) ? 1 : 0, l = K[s], j = l.indexOf(p); let h = 0; for (let i = 0; i < j; i++) h += HOY[l[i].f] * PS; const q = plass[p.e], under = j < l.length - 1;
    if (stor) { const [x, y, z] = ut(p.e, .02, l.length && K[1 - s].length ? (s ? .26 : -.26) * FS : 0, 2.12 * FS); return { x, y: y + h, z, ry: q.v + p.kr * .3, s: PS, sq: under ? .12 : 1 }; }
    const [x, , z] = ut(p.e, 1.28 + p.kr * .05, (s ? 1 : -1) * Math.min(.66, luft * .27) + p.kr * .04, 0); return { x, y: BORD.y + h, z, ry: q.v + (p.f === 2 ? 1.2 * (s ? -1 : 1) : p.kr * .3 - q.v * .4), s: PS, sq: under ? .12 : 1 };
  }
  const send = (p, d, h, snurr = 0, ferdig) => { p.fly = { u: 0, d, h, snurr, fra: { x: p.x, y: p.y, z: p.z, ry: p.ry, s: p.s }, ferdig }; p.vy = 0; };
  const M0 = new T.Matrix4(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), QQ = new T.Quaternion(), EU = new T.Euler(), v1 = V3(0, 0, 0), v2 = V3(0, 0, 0), NUL = new T.Matrix4().makeScale(0, 0, 0), lagM = (M, x, y, z, rx, ry, rz, sx, sy, sz) => M.compose(v1.set(x, y, z), QQ.setFromEuler(EU.set(rx, ry, rz, 'YXZ')), v2.set(sx, sy, sz));
  function stegPakker(dt, tid) {
    for (const p of P) {
      const I = IM[p.f]; if (p.borte && p.krymp <= 0) { for (const n in I) I[n]?.setMatrixAt(p.ix, NUL); continue; } const q = maal(p);
      if (p.fly) { const f = p.fly; f.u = Math.min(1, f.u + dt / f.d); const e = f.u < .5 ? 2 * f.u * f.u : 1 - (2 - 2 * f.u) ** 2 / 2; p.x = f.fra.x + (q.x - f.fra.x) * e; p.z = f.fra.z + (q.z - f.fra.z) * e; p.y = f.fra.y + (q.y - f.fra.y) * e + Math.sin(f.u * Math.PI) * f.h; p.s = f.fra.s + (q.s - f.fra.s) * e + Math.sin(f.u * Math.PI) * .2; p.ry = f.fra.ry + (q.ry - f.fra.ry) * e + f.snurr * TAU * e; p.flip = f.snurr ? Math.sin(f.u * Math.PI) * .5 * Math.sign(f.snurr) : 0; if (f.h > 1 && Math.random() < dt * 34) k.sprut(W(p.x, p.y + .3, p.z), 1, { farger: ['#ffe7a0', FARGER[p.c].baand], fart: .5, opp: .3, liv: .7, tyngde: 1.5, str: .17, glod: 1.9 }); if (f.u >= 1) { p.fly = null; p.trykk = 1; p.flip = 0; f.ferdig?.(); } }
      else { const s = Math.min(1, dt * 11); p.x += (q.x - p.x) * s; p.z += (q.z - p.z) * s; p.ry += (q.ry - p.ry) * s; p.s += (q.s - p.s) * s; if (p.y > q.y + .02) { p.vy -= 26 * dt; p.y += p.vy * dt; if (p.y <= q.y) { p.y = q.y; if (p.vy < -3) p.trykk = Math.min(1, -p.vy / 9); p.vy = 0; } } else { p.vy = 0; p.y += (q.y - p.y) * Math.min(1, dt * 16); } }
      p.trykk = Math.max(0, p.trykk - dt * 3); p.sloyfe += ((q.sq ?? 1) - p.sloyfe) * Math.min(1, dt * 12); const ri = klem(1 - (tid - p.ri) / .7), uro = p.vri, t = Math.sin(p.trykk * 9) * .2 * p.trykk; if (p.borte) p.krymp = Math.max(0, p.krymp - dt * 5);
      const s = p.s * (p.borte ? p.krymp : 1), rz = Math.sin(tid * 52) * .2 * ri + Math.sin(tid * 46) * .09 * uro + p.tilt * (p.paa && p.e < 0 ? 1.2 : .4) + (p.flip || 0), hy = Math.abs(Math.sin(tid * 24)) * .13 * ri + Math.abs(Math.sin(tid * 31)) * .1 * uro;
      lagM(M0, p.x, p.y + hy, p.z, (p.flip || 0) * .6, p.ry, rz, s * (1 + t), s * (1 - t), s * (1 + t)); I.p.setMatrixAt(p.ix, M0); I.b.setMatrixAt(p.ix, M0);
      const L = p.lokk; if (L) { L.t += dt; lagM(M1, L.x * L.t, LOKK[p.f] + L.v * L.t - 7 * L.t * L.t, L.z * L.t, L.t * L.r, 0, L.t * L.r * .7, 1, 1, 1); if (L.t > 1.1) M1.copy(NUL); } else lagM(M1, 0, LOKK[p.f] + uro * Math.max(0, Math.sin(tid * 31)) * .06, 0, 0, 0, uro * Math.sin(tid * 27) * .05, 1, 1, 1);
      if (L) { lagM(M2, p.x, p.y, p.z, 0, p.ry, 0, p.s, p.s, p.s); M1.premultiply(M2); } else M1.premultiply(M0); I.l.setMatrixAt(p.ix, M1); I.m?.setMatrixAt(p.ix, M1); if (I.s) { lagM(M2, 0, LTYKK[p.f], 0, 0, 0, 0, 1, p.sloyfe, 1); M2.premultiply(M1); I.s.setMatrixAt(p.ix, M2); }
    }
    for (const I of IM) if (I) for (const n in I) if (I[n]) I[n].instanceMatrix.needsUpdate = true;
  }

  // ------------------------------------------------------------ terningene
  const TI = mange(D('terning'), N), PI = mange(D('prikker'), N), hvit = new T.Color('#fff8ec'), gul = new T.Color('#ffc93c'), rod = new T.Color('#dc2440'), mork = new T.Color('#2a1838'), lysP = new T.Color('#ffffff'), Tn = med.map((_, i) => ({ i, n: 1 + i % 6, u: 1, v: null, opp: 0, til: 0 })), O = new T.Object3D(); PI.castShadow = false;
  function stegTerninger(dt, tid) {
    for (const t of Tn) {
      const p = plass[t.i], a = A(t.i); if (t.u < 1 && !frys) t.u = Math.min(1, t.u + dt / .8); const vil = t.v && t.u > .82 && tid < t.til ? 1 : 0; t.opp += (vil - t.opp) * Math.min(1, dt * 10); const vises = a && ['ta', 'stjel', 'ring', 'trekk'].includes(fase) && (!stor || t.opp > .02);
      const f = vil || t.opp > .3, farge = f && t.v ? t.v === 'gi' ? rod : gul : hvit; TI.setColorAt(t.i, farge); PI.setColorAt(t.i, farge === rod ? lysP : mork); if (!vises) { TI.setMatrixAt(t.i, NUL); PI.setMatrixAt(t.i, NUL); continue; }
      const kast = klem(t.u / .62), hop = t.u < .62 ? Math.sin(kast * Math.PI) * .8 : t.u < .85 ? Math.sin((t.u - .62) / .23 * Math.PI) * .22 : 0, str = .4 * Math.max(.72, PS), [bx, , bz] = ut(t.i, stor ? .3 : 1.45 + .5 * (t.u < 1 ? kast : 1), (1 - (t.u < 1 ? kast : 1)) * -.5), by = (stor ? p.y + 1.4 : BORD.y + str * .52) + hop, [hx, hy, hz] = ut(t.i, .35, 0, (stor ? 3 : 3.32) * FS + (a?.loft || 0) + Math.sin(tid * 5 + t.i) * .07), w = t.opp, [rx, ry] = OPP[t.n], rul = (1 - klem(t.u / .8)) ** 1.3;
      O.position.set(bx + (hx - bx) * w, by + (hy - by) * w + Math.sin(w * Math.PI) * .5, bz + (hz - bz) * w); O.rotation.set(0, p.v * (1 - w) + Math.sin(tid * 2.3) * .16 * w, 0); O.scale.setScalar(str + (Math.max(.6, .74 * FS) - str) * w); O.updateMatrix(); M1.makeRotationFromEuler(EU.set(rx + rul * 17, ry + rul * 11, rul * 5, 'YXZ')); M0.copy(O.matrix).multiply(M1); TI.setMatrixAt(t.i, M0); PI.setMatrixAt(t.i, M0);
    }
    TI.instanceMatrix.needsUpdate = PI.instanceMatrix.needsUpdate = TI.instanceColor.needsUpdate = PI.instanceColor.needsUpdate = true;
  }

  // ------------------------------------------------------------ innholdet
  const ting = {}, solv = new T.MeshStandardMaterial({ vertexColors: true, metalness: .95, roughness: .16, envMapIntensity: 2.1 }), rodM = new T.MeshStandardMaterial({ color: '#ff3a3a', roughness: .25, emissive: '#7a0010', emissiveIntensity: .6 }); let genser = null, tall = [];
  function lagTing(g, i, brått) { if (ting[g]) return ting[g]; let geo = D(i), M = i === 'solv' ? solv : mat; if (i === 'genser') { genser ||= lagGenser(k, lerret); [geo, M] = genser; } const p = P[g], o = mesh(geo, M); o.visible = true; return ting[g] = { g, i, o, x: p.x, y: p.y, z: p.z, s: brått ? .01 : .15, ry: p.ry, u: 0, hjem: !!brått, fly: null }; }
  function hjemTing(q) { const e = P[q.g].e; if (e < 0) return { x: 0, y: -3, z: 0, s: .01, ry: 0 }; const l = Object.values(ting).filter(x => x.hjem && P[x.g].e === e).sort((a, b) => a.g - b.g), j = l.indexOf(q), n = l.length, b = stor ? .5 : Math.min(.82 * PS + .06, luft * .92 / n), r = (j - (n - 1) / 2) * b, s = stor ? .36 : Math.min(.66, .3 + b * .45); const full = P.some(p => p.e === e && !p.borte && !p.vis), [x, y, z] = stor ? ut(e, .05, r * .8, 2.1 * FS) : ut(e, (full ? 1.95 : 1.3) + (j % 2) * .1, r); return { x, y: stor ? y : BORD.y, z, s, ry: plass[e].v + Math.sin(q.g * 3) * .12 }; }
  function stegTing(dt, tid) {
    for (const q of Object.values(ting)) {
      q.u += dt; if (q.hjem) { const h = hjemTing(q); if (q.fly) { q.fly.u = Math.min(1, q.fly.u + dt / .55); const e = q.fly.u * q.fly.u * (3 - 2 * q.fly.u), f = q.fly.fra; q.x = f.x + (h.x - f.x) * e; q.z = f.z + (h.z - f.z) * e; q.y = f.y + (h.y - f.y) * e + Math.sin(e * Math.PI) * .9; q.s = f.s + (h.s - f.s) * e; if (q.fly.u >= 1) q.fly = null; } else { const s = Math.min(1, dt * 12); for (const n of ['x', 'y', 'z', 's', 'ry']) q[n] += (h[n] - q[n]) * s; } q.o.rotation.set(0, q.ry, 0); q.o.scale.setScalar(q.s); }
      else { const u = klem(q.u / .62), h = q.vis, str = h.s, hop = Math.sin(u * Math.PI) * 1.15 * h.s, land = q.u > .62 ? Math.exp(-(q.u - .62) * 7) * Math.sin((q.u - .62) * 22) * .16 : 0, s = str * (.15 + .85 * sprett(klem(q.u / .5))); q.x = h.x; q.z = h.z; q.y = h.y + hop + (q.i === 'dobbel' ? .06 + Math.sin(tid * 2.4) * .05 : 0); q.s = str; q.ry = h.ry + Math.sin(tid * 1.4) * .22 + (1 - u) ** 2 * 5; q.o.rotation.set(0, q.ry, q.i === 'troll' ? Math.sin(tid * 9) * .09 : q.i === 'kull' ? Math.sin(tid * 7) * .04 : 0); q.o.scale.set(s * (1 + land), s * (1 - land) * (q.i === 'troll' ? 1 + .07 * Math.sin(tid * 13) : 1), s * (1 + land)); }
      q.o.position.set(q.x, q.y, q.z);
    }
    tall = tall.filter(t => { t.u += dt; k.stegSkrift(t.g); const ute = klem((t.u - t.liv) / .25); t.gr.position.y = t.y + Math.sin(tid * 3) * .03; t.gr.scale.setScalar(t.s * (1 - ute)); if (ute >= 1) { gruppe.remove(t.gr); return false; } return true; });
  }
  function lagTall(tekst, x, y, z, s, liv, minus) {
    const pl = tekst[0] === '+', g = k.skrift(pl ? tekst.slice(1) : tekst), gr = new T.Group(); gr.add(g); if (minus) g.traverse(o => { if (o.isMesh) o.material = rodM; }); if (pl) { const q = mesh(PLUSS, mat, [-g.userData.w / 2 - .42, .42, 0], gr); q.castShadow = false; g.position.x = .2; } gr.position.set(x, y, z); gr.scale.setScalar(s); gruppe.add(gr); gr.lookAt(kamP); tall.push({ g, gr, u: 0, y, s, liv }); }
  const PLUSS = k.smelt([del(new T.BoxGeometry(.62, .2, .24), '#ffc93c'), del(new T.BoxGeometry(.2, .62, .24), '#ffc93c')]);

  // ------------------------------------------------------------ skilt med summen, masker og lys
  const skilt = {}, sumAv = i => summen(P.filter(p => p.e === i && ting[p.g]).map(p => ting[p.g].i)), tekstSum = v => (v < 0 ? '−' : '+') + nb(Math.abs(v));
  function visSum(i, v, gull) { const a = A(i); if (!a) return; const n = v === null ? null : tekstSum(v) + gull; if (skilt[i]?.n === n) { if (n !== null) a.visSkilt = false; return; } if (skilt[i]) { gruppe.remove(skilt[i].o); skilt[i].o.material.map?.dispose(); skilt[i].o.material.dispose(); delete skilt[i]; } if (n === null) { a.visSkilt = !stor && fase !== 'apne'; return; } const o = k.skilt([a.p.navn, tekstSum(v)], gull); gruppe.add(o); skilt[i] = { n, o, u: 0 }; a.visSkilt = false; }
  function stegSkilt(dt) { for (const i in skilt) { const q = skilt[i], a = A(+i); if (!a) continue; q.u += dt; const s = (stor ? .82 : N > 9 ? .8 : 1) * (1 + .35 * Math.exp(-q.u * 6) * Math.sin(q.u * 18)), { w, h } = q.o.userData; q.o.scale.set(w / 84 * .5 * s, h / 84 * .5 * s, 1); if (visN) { const c = visN.kort?.[i], f = c ? c[3] ? Math.min(.9, c[3] / (w / 168)) : .74 : 0; if (c) q.o.position.set(c[0], c[1] + h / 336 * f, c[2]); q.o.scale.multiplyScalar(f / (stor ? .82 : N > 9 ? .8 : 1)); } else q.o.position.set(a.sk.pos.x - X0, a.sk.pos.y + (stor ? 3.5 : 2.92) * FS + (a.loft || 0) + (a.sk.hoyde || 0), a.sk.pos.z - Z0); q.o.visible = !visN || !!visN.kort?.[i]; } }
  const maskeG = lagMaske(k), maske = (a, paa, sek = 2.4) => { if (!a) return; if (paa) { a.mTil = k.tid + sek; if (a.mk) return; const o = a.mk = new T.Mesh(maskeG, mat), [y, z] = OYNE[a.p.fig % 13]; o.position.set(0, y, z - .36); o.scale.setScalar(.98); o.castShadow = true; a.sk.hode.add(o); } else if (a.mk) { a.mk.removeFromParent(); a.mk = null; } };
  const straal = sprite(straaler, '#ffd27a', 1), aura = sprite(glo, '#ffd27a', 1), dis = { x: 0, y: 0, z: 0, s: 0, vil: 0 }; straal.visible = aura.visible = false;

  // ------------------------------------------------------------ kameraene
  const kamP = V3(X0, 3, Z0 + 9), langt = vidde / 6.1, BRED = stor ? { p: [0, 4.8, 12.7], l: [0, 3.1, -1.4] } : { p: [0, 4.1 + .25 * langt, 8.6 + 1.8 * langt], l: [0, 2.7, -.9] }; function kam(n, treg, klipp) {
    kamN = n; const q = { bred: [BRED.p, BRED.l, 36], haug: [[-1.6, 3.1, 5.6], [0, 1.3, -.5], 34], klokke: [[1.2, klokke.KY - .1, klokke.z + 5.9], [.1, klokke.KY - .32, klokke.z], 36], ring: [[.2, klokke.KY - .9, klokke.z + 5], [0, klokke.KY - .22, klokke.z], 40], frys: stor ? [[0, 3.6, 10.6], [0, 3.0, -1.8], 36] : [[0, 2.75, 7.2 + 1.9 * langt], [0, 2.35, -1.4], 36] }[n]; k.kamera([X0 + q[0][0], q[0][1], Z0 + q[0][2]], [X0 + q[1][0], q[1][1], Z0 + q[1][2]], q[2], treg); if (klipp) k.klippTil(); }
  function kamEier(i, inn, treg, klipp) { const p = plass[i], sd = p.x > .5 ? -1 : 1, d = 8.2 - inn, [x, , z] = ut(i, d, sd * 1.15), [lx, , lz] = ut(i, 1.2, sd * .8); kamP.set(X0 + x, 3 - inn * .2, Z0 + z); k.kamera(kamP.toArray(), [X0 + lx, 1.5, Z0 + lz], 34, treg); if (klipp) k.klippTil(); }

  // ------------------------------------------------------------ åpningen
  function nyttSteg(a) {
    const [nr, ant, ids, t0, pop, t1] = a, siste = nr === ant - 1; for (const q of Object.values(ting)) if (!q.hjem) { q.hjem = true; q.fly = { u: 0, fra: { x: q.x, y: q.y, z: q.z, s: q.s } }; }
    const en = ids.length === 1 && !stor, e = P[ids[0]].e, forrige = visN; visN = { nr, ids, t0, pop, t1, siste, en, e, apnet: false, vis: j => en ? j === e : ids.some(g => P[g].e === j) };
    if (en) { const sd = plass[e].x > .5 ? -1 : 1, p = P[ids[0]], [x, , z] = ut(e, 2.5, sd * 1.62), [cx, , cz] = ut(e, 2.25, sd * -.72); visN.kort = { [e]: [cx, BORD.y + .02, cz] }; p.vis = { x, y: BORD.y, z, ry: plass[e].v - sd * .16, s: siste ? 1.06 : .98, sq: 1 }; send(p, .38, .9, 0); kamEier(e, 0, 5, !forrige || forrige.e !== e); kamEier(e, siste ? 1.7 : .55, siste ? .5 : 1.1); }
    else { ids.sort((a, b) => plass[P[a].e].x - plass[P[b].e].x || a - b); const n = ids.length, dx = Math.min(1.95, 12.6 / n), s = Math.min(1.12, dx * .72), b = Math.max(3.4, (n - 1) * dx / 2 + 1.3), d = b / Math.tan(17 * Math.PI / 180) / k.aspekt + 1.2, kort = visN.kort = {}; ids.forEach((g, j) => { const x = (j - (n - 1) / 2) * dx, z = .1 + (1 - (x / 7) ** 2) * .5, i = P[g].e, c = kort[i]; P[g].vis = { x, y: BORD.y, z, ry: -x * .05, s, sq: 1 }; send(P[g], .45, 1.6, .5); if (c) { c[0] = (c[0] * c[4] + x) / ++c[4]; c[3] += dx; } else kort[i] = [x, BORD.y + .01, z + .62 * s + .12, dx * .94, 1]; }); kamP.set(X0, 3.1, Z0 + .8 + Math.max(6, d)); k.kamera(kamP.toArray(), [X0, 1.35, Z0 + .3], 34, 3.4); if (!forrige) k.klippTil(); }
    const e0 = A(e); k.lyskaster(0, en ? e0 : W(0, 0, 1.2), { bredde: en ? 1.6 : 4.4, farge: '#ffdca0', styrke: .7 }); if (en) { const v = P[ids[0]].vis; k.lyskaster(1, W(v.x, .1, v.z), { bredde: 1.3, farge: '#fff0d8', styrke: .75 }); } else k.lyskaster(1, null); { const v = P[ids[0]].vis; k.fokus(W(en ? v.x : 0, 1.2, v.z - 1.1), { bredde: 2.7 }); }
    k.stemning(siste ? 'morke' : 'triks'); for (const a of k.liste()) if (!['trist'].includes(a.sk.modus)) a.sk.modus = 'ro'; for (const g of ids) { const o = A(P[g].e); if (o) { o.sk.modus = siste ? 'skrem' : 'ro'; o.til = 1e9; } }
    dis.vil = siste ? 1 : .0; { const v = P[ids[0]].vis; Object.assign(dis, { x: en ? v.x : 0, y: BORD.y + .8, z: v.z - .3 }); }
  }
  function apne() { // lokket smeller av, og innholdet spretter opp
    const V = visN; V.apnet = true; for (const [j, g] of V.ids.entries()) {
      const p = P[g], i = m.i[g], q = lagTing(g, i), h = { ...p.vis }, a = A(p.e), c = W(h.x, h.y + .7 * h.s, h.z), god = bra(i), t = TING[i]; q.vis = h; q.x = h.x; q.y = h.y; q.z = h.z; q.u = 0; p.lokk = { t: 0, v: 5.6 + Math.random(), x: (j % 2 ? 1 : -1) * (1.2 + Math.random()), z: -1.4, r: 6 * (j % 2 ? 1 : -1) }; p.borte = true; p.krymp = 1; p.vri = 0;
      if (i === 'kull') k.sprut(c, V.en ? 80 : 34, { farger: ['#0d0a14', '#2a2038', '#ff5a14'], fart: 3.4, opp: 3.4, liv: 1.5, tyngde: 7, str: .3, glod: 1 }); else if (i === 'gull') { k.sprut(c, 190, { farger: ['#ffc928', '#fff2c0', '#ffae00'], fart: 6, opp: 7, liv: 2.6, tyngde: 7, glod: 2.1 }); k.konfetti(W(h.x, h.y + 1.5, h.z - 2.2), 130); } else k.sprut(c, V.en ? 60 : 26, god ? { farger: ['#ffd257', '#fff2c0', FARGER[p.c].papir, FARGER[p.c].baand], opp: 4.6, fart: 3.6, liv: 1.2, tyngde: 9, str: .17, glod: 1.7 } : { farger: ['#8fd06a', '#7a4bd0'], opp: 4, fart: 3.4, liv: 1.3, glod: 1.5 });
      const tekst = t.x ? (t.x > 1 ? 'x2' : 'Halvt!') : t.v < 0 ? '-' + -t.v : '+' + t.v, liv = (V.t1 - V.pop) / 1000 - .12, st = V.en ? (i === 'gull' ? .5 : .44) : Math.min(.4, h.s * .4); lagTall(tekst, h.x, h.y + TOPP[i] * h.s + .16, h.z + .12, st, liv, !god);
      const v = sumAv(p.e); if (a) { visSum(p.e, v ?? 0, false); a.til = 1e9; if (god) { still(a, 'jubel', 99); a.sk.hoppOpp(i === 'gull' ? 8 : 5); if (t.v > 0) k.mynter(W(h.x, h.y + .9, h.z), a, klem(Math.round(t.v / (V.en ? 70 : 130)), 3, 24), { tid: .7, hoyde: 1.6, mellom: .03, str: .5 }); } else { still(a, i === 'kull' ? 'trist' : 'skrem', 99); a.sk.trykk = 1; a.sk.hoppOpp(3); } }
    }
    const i = m.i[V.ids[0]]; k.slag(i === 'gull' ? 1 : .55); k.rist(i === 'gull' ? 1.1 : i === 'kull' ? .75 : .3); if (i === 'gull') { k.stemning('gull'); dis.vil = 2.2; for (const a of k.liste()) if (a !== A(V.e)) still(a, a.nr % 3 ? 'jubel' : 'skrem', 99); k.lyskaster(1, W(P[V.ids[0]].vis.x, .1, P[V.ids[0]].vis.z), { bredde: 1.7, farge: '#ffd257', styrke: 1.2 }); } else dis.vil = i === 'dobbel' || i === 'sjekk' ? 1.1 : 0;
    straal.material.color.set(bra(i) ? '#ffcf70' : '#8a6ad0'); aura.material.color.set(bra(i) ? '#ffc25a' : '#7a5ac0'); if (V.en) { const w = W(P[V.ids[0]].vis.x, 2.4, P[V.ids[0]].vis.z + 1.4); LYS.varmPos = [w.x, w.y + 1.2, w.z + 1.4]; LYS.varm = i === 'gull' ? 60 : 34; LYS.varmFarge = bra(i) ? '#ffc070' : '#9a8aff'; }
  }
  function alleSummer(F) { const r = med.map((_, i) => [i, F ? A(i)?.p.pluss ?? 0 : sumAv(i) ?? TROST]).filter(x => A(x[0])).sort((a, b) => b[1] - a[1]), t = r[0]?.[1]; r.forEach(([i, v], j) => { if (!stor || j < 6) visSum(i, v, v === t); const a = A(i); still(a, v === t ? 'jubel' : v < 0 ? 'trist' : j < r.length / 2 ? 'dans' : 'ro', 99); }); return r; }

  // ------------------------------------------------------------ fasene
  function nyFase(f) {
    const fra = fase; fase = f; frys = false; tyv = false; k.lyskaster(0, null); k.lyskaster(1, null); klokke.ringer = false;
    if (f === 'ta') { k.stemning('vanlig'); klokke.vil = 1; klokke.nerve = 0; if (!fra) { kam('haug', 9, true); k.fokus(W(0, 1.4, 0), { bredde: 3 }); k.modus('ro'); } }
    if (f === 'trekk') { kam('klokke', 3.4); k.fokus(W(0, klokke.KY, klokke.z), { bredde: 2 }); klokke.vilGap = .5; k.modus('ro'); }
    if (f === 'stjel') { kam('bred', 2.6); k.fokus(W(0, 1.2, -2.3), { bredde: 3.1 }); klokke.vil = -.1; klokke.vilGap = .3; klokke.trekk = 0; }
    if (f === 'ring') { kam('ring', 9, true); k.fokus(W(0, klokke.KY, klokke.z), { bredde: 2.4 }); klokke.ringer = true; klokke.vil = -.2; frys = true; k.rist(1.4); k.slag(1); k.stemning('ran'); for (const a of k.liste()) { still(a, 'skrem', 99); maske(a, false); a.sk.hoppOpp(5); } k.sprut(W(0, klokke.KY + 1, klokke.z + .6), 80, { farger: ['#ffd257', '#fff2c0'], fart: 7, opp: 2, liv: 1, glod: 2.2 }); }
    if (f === 'apne') { k.fokus(null); klokke.nerve = 0; klokke.vil = .5; klokke.vilGap = .16; for (const p of P) p.vri = 0; for (const a of k.liste()) a.visSkilt = false; Object.assign(LYS, { himmel: .8, mane: 3.2, front: 1.7 }); }
    if (f === 'slutt') { visN = null; for (const q of Object.values(ting)) if (!q.hjem) { q.hjem = true; q.fly = { u: 0, fra: { x: q.x, y: q.y, z: q.z, s: q.s } }; } k.stemning('fest'); dis.vil = 0; Object.assign(LYS, { himmel: .62, mane: 2.9, front: .95, varm: VARM, varmFarge: '#ff8a3c', varmPos: ILDPOS }); kam('frys', 2.4, true); kam('bred', 1.1); alleSummer(); }
  }
  const interesse = (x, z, v = 1) => { fokus.set(x, 0, z); vekt = v; };
  function hendelse(h) {
    const a = A(h.i); if (h.t === 'k') { const t = Tn[h.i]; if (t) { t.u = 0; t.n = h.n; t.v = h.v || null; t.til = k.tid + (h.v ? 1.5 : 0); } if (a && !stor) a.sk.trykk = Math.max(a.sk.trykk || 0, .35); if (h.v && a) { a.til = k.tid + 1.2; a.sk.modus = h.v === 'gi' ? 'jubel' : 'jubel'; if (h.v === 'st' && !stor) maske(a, true); } return; }
    if (h.t === 'hopp') return a?.sk.hoppOpp(4.6); const p = P[h.g]; if (!p) return; if (h.t === 'ri') { p.ri = k.tid; return; } const t = Tn[h.i]; if (t) t.til = 0;
    if (h.t === 'ta') { flytt(p, h.i); send(p, .6, 1.9, .5, () => { if (a) a.sk.trykk = .8; }); if (a) { a.sk.hoppOpp(4.4); still(a, 'jubel', .9); } }
    if (h.t === 'st') { const o = A(h.m), fx = p.x, fz = p.z; flytt(p, h.i); send(p, .78, 2.3, 1, () => { if (a) { a.sk.trykk = 1; k.sprut(W(p.x, p.y + .5, p.z), 14, { farger: ['#ffd257', '#fff2c0'], fart: 2.6, opp: 2.6, liv: .6, str: .17, glod: 2 }); } }); if (a) { still(a, 'jubel', 1.5); a.sk.hoppOpp(5); if (!stor) maske(a, true, 1.9); } if (o) { o.sk.modus = 'skrem'; o.sk.hoppOpp(4.2); o.til = k.tid + .7; o.neste = 'trist'; } k.slag(.22); k.rist(.16); interesse((fx + plass[h.i].x) / 2, (fz + plass[h.i].z) / 2); if (tyv || m.t - m.f0 > 24000 || N < 8) k.lyskaster(0, a, { bredde: 1.35, farge: tyv ? '#ff6a5a' : '#ffe2b0' }); }
    if (h.t === 'gi') { const o = A(h.m); flytt(p, h.m); send(p, .95, 2.9, -1, () => { if (o) { o.sk.modus = 'skrem'; o.sk.hoppOpp(4); o.til = k.tid + .9; o.sk.trykk = 1; } k.sprut(W(p.x, p.y + .4, p.z), 16, { farger: ['#c58aff', '#8a5ae0'], fart: 2.2, opp: 2, liv: .8, str: .2, glod: 1.6 }); }); if (a) { still(a, 'dans', 1.6); a.sk.hoppOpp(4); } interesse((p.x + plass[h.m].x) / 2, (p.z + plass[h.m].z) / 2); }
  }

  return {
    lys: LYS,
    spor(S, skifte) { plasser(skifte); for (const p of P) { const q = maal(p); Object.assign(p, { x: q.x, z: q.z, ry: q.ry, s: q.s, y: q.y + 4 + (p.paa ? 2.4 : 0) + p.kr }); } if (!fase) nyFase('ta'); },
    ramme(ny) {
      const forst = !tM; m = ny; tM = k.tid; if (ny.f !== fase) { if (forst && ny.f !== 'ta') { P.forEach(p => flytt(p, ny.e[p.g])); } nyFase(ny.f); }
      for (const h of ny.h || []) hendelse(h); for (const p of P) if (p.e !== ny.e[p.g] && ny.e[p.g] >= 0) { flytt(p, ny.e[p.g]); send(p, .7, 2.2, .5); }
      for (const [i, v] of ny.v || []) { const t = Tn[i]; if (t) { t.v = v; t.til = k.tid + .4; } }
      if (ny.f === 'stjel') { if (!!ny.y !== tyv) { tyv = !!ny.y; k.stemning(tyv ? 'ran' : 'vanlig'); if (tyv) { k.slag(.8); k.rist(.5); if (N <= 10) for (const a of k.liste()) maske(a, true, 6.2); } } }
      if (ny.f === 'apne') { for (const g in ny.i) if (!visN?.ids.includes(+g) && !ting[g]) { const q = lagTing(+g, ny.i[g], true); q.hjem = true; P[g].borte = true; P[g].krymp = 0; } if (ny.a && visN?.nr !== ny.a[0]) nyttSteg(ny.a); if (visN && !visN.apnet && ny.i[visN.ids[0]]) apne(); }
      if (ny.f === 'slutt') for (const g in ny.i) if (!ting[g]) { const q = lagTing(+g, ny.i[g], true); q.hjem = true; P[g].borte = true; P[g].krymp = 0; }
    },
    steg(dt, tid) {
      const u = m.t - m.f0 + (tid - tM) * 1000, K = klokke;
      if (fase === 'ta' && kamN === 'haug' && u > 1500) { kam('bred', 1.7); k.fokus(W(0, 1.2, -2.3), { bredde: 3.1 }); }
      if (fase === 'trekk') { K.trekk = klem((u - 350) / 2100); K.vil = u < 900 ? 1 : u < 1500 ? .35 : u < 1900 ? .8 : -.15; K.nerve = .25 * K.trekk; if (u > 2500) { K.trekk = 0; K.vilGap = .9; } if (u > 2700 && kamN === 'klokke') { kam('bred', 2.6); k.fokus(null); } }
      if (fase === 'stjel') {
        K.nerve = .12 + .88 * klem(u / 25000) ** 1.4; const takt = u < 9000 ? 1000 : u < 25000 ? 500 : 250, s = Math.floor(u / takt); if (s !== K.s0) { K.s0 = s; K.tikk = 1; } K.vilGap = .2 + .5 * klem(u / 25000);
        const n = klem(u / 25000), puls = u > 25000 ? .5 + .5 * Math.sin(tid * 9) : 0, bx = fokus.x * .17 * vekt; k.kamera([X0 + BRED.p[0] + bx * .6, BRED.p[1] - n * .25, Z0 + BRED.p[2] - n * .75], [X0 + bx, BRED.l[1], Z0 + BRED.l[2]], 36 - n, 2.2); vekt = Math.max(0, vekt - dt * .5);
        LYS.varm = VARM + (tyv ? 60 : 0) + puls * 70; LYS.varmFarge = tyv || u > 25000 ? '#ff4a2a' : '#ff8a3c'; if (u > 25000 && (hjerte -= dt) < 0) { hjerte = 1; k.slag(.18); }
        K.blikk[0] += (klem(fokus.x / 6, -1, 1) * .75 * Math.min(1, vekt * 2) - K.blikk[0]) * Math.min(1, dt * 7); K.blikk[1] += ((vekt > .1 ? -.35 : 0) - K.blikk[1]) * Math.min(1, dt * 7);
      } else if (fase !== 'ring') { K.blikk[0] += (0 - K.blikk[0]) * dt * 4; K.blikk[1] += (0 - K.blikk[1]) * dt * 4; }
      if (fase === 'ring' && u > 1500 && K.ringer) { K.ringer = false; K.nerve = 0; K.vilGap = .06; k.stemning('morke'); kam('frys', 9, true); kam('frys', .4); k.fokus(null); for (const a of k.liste()) { a.sk.modus = 'ro'; a.til = 1e9; } }
      if (fase === 'fasit' && slutt && tid > slutt) { slutt = null; kam('bred', 1.1); k.lysshow?.(4); }
      if (visN && fase === 'apne') { const v = klem((u - visN.t0) / Math.max(200, visN.pop - visN.t0)); if (!visN.apnet) { for (const g of visN.ids) P[g].vri = v * v * (visN.siste ? 1.5 : 1); if (visN.siste) dis.vil = v * 1.5; } }
      stegStue(dt, tid); if (!frys) stegPakker(dt, tid); stegTerninger(dt, tid); stegTing(dt, tid); stegSkilt(dt);
      dis.s += (dis.vil - dis.s) * Math.min(1, dt * 6); straal.visible = aura.visible = dis.s > .02; if (straal.visible) { straal.position.set(dis.x, dis.y, dis.z - .5); aura.position.copy(straal.position); straal.scale.setScalar(dis.s * 4.6); aura.scale.setScalar(dis.s * 3.4); straal.material.rotation = tid * .35; straal.material.opacity = .55; aura.material.opacity = .5; }
      for (const a of k.liste()) { if (a.til && tid > a.til) { a.til = 0; if (a.neste) { a.sk.modus = a.neste; a.neste = null; a.til = tid + 1.3; } else if (fase === 'stjel' || fase === 'ta' || fase === 'trekk') a.sk.modus = 'ro'; } if (a.mk && tid > a.mTil) maske(a, false); }
    },
    fasit(S) {
      const F = S.fasit, ferdig = Object.keys(ting).length; plasser(!ferdig && !tM); F.p.forEach(([e, i], g) => { const p = P[g]; if (p.e !== e && e >= 0) flytt(p, e); if (!i) return; if (!ting[g]) { const q = lagTing(g, i, true); q.hjem = true; } p.borte = true; p.krymp = 0; }); if (!ferdig) stegPakker(1, 0);
      fase = 'fasit'; visN = null; frys = false; klokke.ringer = false; klokke.vil = -.1; klokke.vilGap = .9; dis.vil = 0; for (const t of tall) t.liv = 0; k.stemning('fest'); const r = alleSummer(F); for (const i in skilt) visSum(+i, null); if (stor) { const topp = new Set(r.slice(0, 5).map(x => med[x[0]])); for (const a of k.liste()) a.visSkilt = topp.has(a.p.pid); }
      const v = r[0]?.[0]; if (v != null) { const p = plass[v]; kamEier(v, .4, 9, true); k.lyskaster(0, A(v), { bredde: 1.7, farge: '#ffe2a0' }); k.konfetti(W(p.x, p.y + 3, p.z + 1), 160); k.mynter(W(p.x, p.y + 7, p.z + 1), A(v), 34, { hoyde: .5, spre: 1.8 }); slutt = k.tid + 2.8; }
    },
    rydd() { gjemt.forEach(o => { o.visible = true; }); for (const a of k.liste()) { maske(a, false); a.til = 0; a.neste = null; } k.fokus?.(null); },
  };
};
