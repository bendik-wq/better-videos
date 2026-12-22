// Gaveregn: sleden flyr over torget og tipper ut gaver. Løp under, bær dem på hodet og få dem hjem til din egen slede.
// Ting: 1 liten gave, 2 stor gave, 3 gullstjerne, 4 kullklump, 5 liten gullgave, 6 stor gullgave (de to siste faller bare i gullregnet).
export const VERDI = [0, 1, 3, 5, 0, 2, 6], VEKT = [0, 1, 2.6, .6, 0, 1, 2.6], TID = 46, GULL = 36e3, MAKS = 10, TURER = 7, TURTID = 3800;
export const FARGER = ['#e8343f', '#2f7bea', '#22a457', '#ffc21f', '#9a4fe0', '#ff7a1a', '#ff6fb5', '#1fc4c9'], FARGENAVN = ['rød', 'blå', 'grønn', 'gul', 'lilla', 'oransje', 'rosa', 'turkis'];
export const turStart = i => i < TURER - 1 ? 500 + i * 5700 : GULL - 300, sledeX = (r, u, rx) => r * (u * 2 - 1) * (rx + 13);
const NAA = 1.02, KROPP = 1.16, FART = 5.7, runde = x => Math.round(x * 100) / 100, G = x => Math.round(x * 20), tall = x => typeof x === 'number' && Number.isFinite(x) ? Math.max(-1, Math.min(1, x)) : 0;
const vekt = b => b.reduce((s, k) => s + VEKT[k], 0), verdi = b => b.reduce((s, k) => s + VERDI[k], 0);

// Hele regnet legges ved start: når hver ting slippes, hva det er, og hvor den lander.
function lagPlan(k, n, rx, rz, hj) {
  const plan = [];
  for (let i = 0; i < TURER; i++) {
    const gull = i === TURER - 1, r = i % 2 ? -1 : 1, t0 = turStart(i), antall = Math.round((5 + n * 1.5) * (gull ? 1.7 : i ? 1 : .8)), brukt = [], tid = gull ? 4800 : TURTID, stjerner = gull || i % 2 ? (n > 14 ? 2 : 1) : 0;
    for (let j = 0; j < antall; j++) {
      let x, z, prov = 0; do { const a = k.rnd() * Math.PI * 2, q = Math.sqrt(k.rnd()) * .9; x = Math.cos(a) * rx * q; z = Math.sin(a) * rz * q; } while (++prov < 25 && (hj.some(h => Math.hypot(h[0] - x, h[1] - z) < 2.7) || brukt.some(b => Math.hypot(b[0] - x, b[1] - z) < 1.7)));
      brukt.push([x, z]); const l = k.rnd(), type = j < stjerner ? 3 : gull ? (l < .1 ? 4 : l < .4 ? 6 : 5) : i && l < .13 + i * .012 ? 4 : l > .76 ? 2 : 1;
      plan.push([Math.round(t0 + tid * (.5 + x / (rx + 13) * r / 2) + k.rnd() * 350), type, runde(x), runde(z), r]);
    }
  }
  return plan.sort((a, b) => a[0] - b[0]);
}

export default {
  id: 'regn', navn: 'Gaveregn', regel: 'Løp under gavene som faller, og bær dem hjem til sleden din. Bare det du får hjem, teller!',
  tid: TID, fasitTid: 10, spenn: 0, antall: 1, minSpillere: 2, hz: 14, mobilHver: 2,
  start(k) {
    const pids = k.stokk(k.pids), n = pids.length, m = Math.min(8, Math.max(2, n)), [rx, rz] = n <= 4 ? [7.6, 5.9] : n <= 8 ? [9, 6.9] : n <= 14 ? [10.4, 7.9] : n <= 24 ? [10.8, 8.4] : [12.2, 9.6];
    const hj = Array.from({ length: m }, (_, i) => { const a = -Math.PI / 2 + (i + (m % 2 ? 0 : .5)) / m * Math.PI * 2; return [runde(Math.cos(a) * (rx + .8)), runde(Math.sin(a) * (rz + .8))]; });
    const sp = Object.fromEntries(pids.map((p, i) => { const h = i % m, rad = Math.floor(i / m), l = Math.hypot(...hj[h]), ut = 2.4 + rad * 1.25, x = hj[h][0] * (1 - ut / l), z = hj[h][1] * (1 - ut / l); return [p, { x: runde(x), z: runde(z), vx: 0, vz: 0, ix: 0, iz: 0, h, b: [], v: 0, s: 0, fri: 0, nei: 0, rort: 0 }]; }));
    return { rx, rz, hj, sp, ting: [], plan: lagPlan(k, n, rx, rz, hj), nr: 0, tur: 0, gull: 0 };
  },
  apent: L => ({ rx: L.rx, rz: L.rz, hj: L.hj, hjem: Object.fromEntries(Object.entries(L.sp).map(([p, s]) => [p, s.h])) }),
  inn(k, L, pid, v) { const p = L.sp[pid]; if (!p || !v || typeof v !== 'object' || !('x' in v)) return; p.ix = tall(v.x); p.iz = tall(v.y); const l = Math.hypot(p.ix, p.iz); if (l > 1) { p.ix /= l; p.iz /= l; } if (l > .2) p.rort = 1; },
  tikk(k, L, t, dt) {
    const s = dt / 1000, inne = k.pids.filter(p => L.sp[p]), S = id => L.sp[id];
    while (L.tur < TURER && t >= turStart(L.tur)) { k.hendelse({ t: 'slede', r: L.tur % 2 ? -1 : 1, d: L.tur === TURER - 1 ? 4800 : TURTID, g: L.tur === TURER - 1 ? 1 : 0 }); L.tur++; }
    if (!L.gull && t >= GULL) { L.gull = 1; k.hendelse({ t: 'gull' }); }
    while (L.plan.length && L.plan[0][0] <= t) { const [, type, x, z] = L.plan.shift(); L.ting.push({ i: ++L.nr, k: type, x, z, l: Math.round(t + (type === 3 ? 3400 : type === 2 || type === 6 ? 2500 : 2150)) }); if (type === 3) k.hendelse({ t: 'stjerne' }); }
    // Løping: mye på hodet gjør deg treg
    for (const id of inne) {
      const p = S(id), v = t < p.s ? 0 : FART / (1 + vekt(p.b) * .058), b = 1 - Math.exp(-(t < p.s ? 4 : 8) * s); p.vx += (p.ix * v - p.vx) * b; p.vz += (p.iz * v - p.vz) * b; p.x += p.vx * s; p.z += p.vz * s;
      const e = Math.hypot(p.x / L.rx, p.z / L.rz); if (e > 1) { p.x /= e; p.z /= e; }
    }
    // Den som kommer med størst fart, slår gaver av den andre
    const mist = (id, n, av) => { const p = S(id), ut = []; while (n-- > 0 && p.b.length) { const type = p.b.pop(), a = k.rnd() * 6.283, d = 1.5 + k.rnd() * 1.1; let x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; const e = Math.hypot(x / L.rx, z / L.rz) / .94; if (e > 1) { x /= e; z /= e; } L.ting.push({ i: ++L.nr, k: type, x: runde(x), z: runde(z), l: Math.round(t + 520) }); ut.push(L.nr); } p.nei = t + 900; return ut.length ? { p: id, i: ut, ...(av ? { a: av } : {}) } : null; };
    for (let i = 0; i < inne.length; i++) for (let j = i + 1; j < inne.length; j++) {
      const a = S(inne[i]), b = S(inne[j]), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01; if (d >= KROPP) continue;
      const nx = dx / d, nz = dz / d, inn = (KROPP - d) / 2, fa = a.vx * nx + a.vz * nz, fb = -(b.vx * nx + b.vz * nz); a.x -= nx * inn; a.z -= nz * inn; b.x += nx * inn; b.z += nz * inn;
      if (fa + fb < 2.9) continue; let smell = 0;
      for (const [offer, id, slar, sid, f, g, r] of [[b, inne[j], a, inne[i], fa, fb, 1], [a, inne[i], b, inne[j], fb, fa, -1]]) if (f > g - .4 && t > offer.fri) {
        offer.fri = t + 1400; smell = 1; offer.vx += nx * r * f * 1.3; offer.vz += nz * r * f * 1.3; const h = mist(id, f > 4.6 && offer.b.length > 3 ? 2 : 1, sid); if (h) { k.hendelse({ t: 'mist', ...h }); k.til(id, { t: 'dult', av: k.spiller(sid)?.navn || '' }); k.til(sid, { t: 'dyttet' }); }
      }
      if (smell) { const f = Math.min(1, .5); a.vx *= f; a.vz *= f; b.vx *= f + .4; b.vz *= f + .4; k.hendelse({ t: 'dunk', x: G((a.x + b.x) / 2), z: G((a.z + b.z) / 2) }); }
    }
    // Plukke opp det som har landet, og levere hjemme
    L.ting = L.ting.filter(q => {
      if (t < q.l) return true; if (t > q.l + (q.k === 4 ? 4500 : 16e3)) return false; let best = null, bd = NAA;
      for (const id of inne) { const p = S(id), d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd && t > p.s && (q.k === 4 ? t > p.fri || t < q.l + 150 : t > p.nei && p.b.length < MAKS)) { bd = d; best = id; } }
      if (!best) return true; const p = S(best);
      if (q.k === 4) { p.s = t + 1200; p.fri = t + 2600; const h = mist(best, Math.min(4, Math.ceil(p.b.length / 2))); p.nei = p.s; k.hendelse({ t: 'kull', p: best, x: G(q.x), z: G(q.z), i: h?.i || [] }); k.til(best, { t: 'kull' }); return false; }
      p.b.push(q.k); k.hendelse({ t: 'tok', p: best, i: q.i, k: q.k }); k.til(best, { t: 'tok', k: q.k }); return false;
    });
    for (const id of inne) { const p = S(id), h = L.hj[p.h]; if (!p.b.length || t < p.s || Math.hypot(p.x - h[0], p.z - h[1]) > 2) continue; const v = verdi(p.b); p.v += v; k.hendelse({ t: 'lev', p: id, v, b: p.b.join('') }); k.til(id, { t: 'lev', v }); p.b = []; }
  },
  // sp: pid → [x, z, det på hodet, hjemme på sleden, svimmel]. ti: [nummer, slag, x, z, tideler til den lander]. Alle mål er tjuedeler.
  tv: (k, L, t) => ({ sp: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(p => { const s = L.sp[p]; return [p, [G(s.x), G(s.z), s.b.join(''), s.v, t < s.s ? 1 : 0]]; })), ti: L.ting.map(q => [q.i, q.k, G(q.x), G(q.z), Math.max(0, Math.ceil((q.l - t) / 100))]) }),
  mobil: (k, L, pid, t) => { const p = L.sp[pid]; if (!p) return null; const h = L.hj[p.h], dx = h[0] - p.x, dz = h[1] - p.z; return { b: verdi(p.b), n: p.b.length, v: p.v, s: t < p.s ? 1 : 0, r: Math.round(Math.atan2(dx, -dz) * 180 / Math.PI), d: runde(Math.hypot(dx, dz)), st: L.ting.some(q => q.k === 3 && t < q.l) ? 1 : 0, igjen: Math.max(0, Math.round((TID * 1000 - t) / 1000)) }; },
  fasit(k, L) {
    const inne = k.pids.filter(p => L.sp[p]), best = Math.max(1, ...inne.map(p => L.sp[p].v)), topp = Math.min(1000, 400 + best * 40), gi = {};
    for (const p of inne) { const s = L.sp[p]; gi[p] = Math.round(((s.rort ? 50 : 0) + (s.v ? (topp - 50) * (s.v / best) ** 1.15 : 0)) / 10) * 10; }
    const rekke = [...inne].sort((a, b) => L.sp[b].v - L.sp[a].v);
    return { gi, rekke, v: Object.fromEntries(inne.map(p => [p, L.sp[p].v])), igjen: Object.fromEntries(inne.filter(p => L.sp[p].b.length).map(p => [p, verdi(L.sp[p].b)])), sp: Object.fromEntries(inne.map(p => [p, [G(L.sp[p].x), G(L.sp[p].z)]])) };
  },
};
