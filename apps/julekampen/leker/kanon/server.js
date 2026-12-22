// Nissekanonen: tre salver. Alle sikter samtidig, og på «Fyr!» skytes hele gjengen ut av den samme kanonen mot en pipe i snøen.
import { land, start as utgang, AMAX } from './fysikk.js';
const INTRO = 1800, SIKT = 8000, FLY = 7200, SALVER = 3; // millisekunder
const tall = x => typeof x === 'number' && Number.isFinite(x), klem = (x, a, b) => Math.min(b, Math.max(a, x)), r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
const summer = (L, p) => L.sum[p]?.[0] || 0;

function nySalve(k, L, t) { L.fase = 'sikt'; L.fyr = Math.round(t) + SIKT; L.sikt = {}; L.sk = {}; L.landet = {}; }
function fyr(k, L, t) {
  const b = L.baner[L.nr]; L.fase = 'fly'; L.fyrt = Math.round(t); const sov = [];
  for (const p of k.pids) {
    const s = L.sikt[p], a = s ? s[0] : (k.rnd() - .5) * .5, pw = s ? s[1] : -.13 + k.rnd() * .05, l = land(a, pw, b.v, b.m), po = l.po * (L.nr === SALVER - 1 ? 2 : 1); if (!s) sov.push(p);
    L.sk[p] = [...utgang(a, pw), l.T, l.x, l.z, po, l.d]; L.sist[p] = { a: r3(a), p: r3(pw), x: l.x, z: l.z, dx: r2(l.x - b.m.x), dz: r2(l.z - b.m.z), po, r: b.m.r, sov: s ? 0 : 1 };
    const q = L.sum[p] ||= [0, 0, 0, 0]; q[0] += po; q[1] = r2(q[1] + Math.min(80, l.d)); if (l.po === 5) q[2]++; if (s) q[3]++;
  }
  k.hendelse({ t: 'fyr', sov: sov.slice(0, 4) });
}
export default {
  id: 'kanon', navn: 'Nissekanonen', regel: 'Dra bakover på mobilen, sikt og slipp. Treff ringene på snøen, eller aller helst rett ned i pipa!',
  tid: 52, fasitTid: 10, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) {
    const s = k.tilfeldig(2) ? 1 : -1, u = n => (k.rnd() * 2 - 1) * n, bane = (x, z, r, v) => ({ m: { x: r2(x), z: r2(z), r }, v: Math.round(v) });
    const L = { nr: 0, fase: 'intro', fyr: INTRO + SIKT, fyrt: 0, sikt: {}, sk: {}, landet: {}, sist: {}, sum: Object.fromEntries(k.pids.map(p => [p, [0, 0, 0, 0]])), // sum: poeng, samlet avstand, piper, antall siktede skudd
      baner: [bane(u(2), -60 + u(2), [1.9, 4.4, 7.6, 11], s * 3), bane(s * (8 + u(1.5)), -73 + u(2.5), [1.8, 3.9, 6.6, 9.4], -s * (6 + k.tilfeldig(2))), bane(-s * (7 + u(2)), -66 + u(4), [1.7, 3.4, 5.6, 7.9], s * (9 + k.tilfeldig(3)))] };
    return L;
  },
  apent: () => ({ salver: SALVER }),
  inn(k, L, pid, v, t) {
    if (L.fase === 'fly' || !v || typeof v !== 'object' || !tall(v.a) || !tall(v.p)) return; // skuddet er låst når kanonen har smelt
    const p = klem(v.p, 0, 1); if (p < .08) return;
    L.sikt[pid] = [r3(klem(v.a, -AMAX, AMAX)), r3(p), v.s === 1 ? 1 : 0];
  },
  tikk(k, L, t) {
    if (L.fase === 'intro' && t >= INTRO) L.fase = 'sikt';
    if (L.fase !== 'fly') { if (t >= L.fyr) fyr(k, L, t); return; }
    const u = t - L.fyrt;
    for (const p of k.pids) { const s = L.sk[p]; if (s && !L.landet[p] && u >= s[3] * 1000) { L.landet[p] = 1; k.hendelse({ t: 'land', p, po: s[6], pipe: s[7] === 0 && s[6] > 0 ? 1 : 0 }); } }
    if (u < FLY) return; if (L.nr === SALVER - 1) return true;
    L.nr++; nySalve(k, L, t); k.hendelse({ t: 'salve', nr: L.nr });
  },
  tv(k, L, t) {
    const b = L.baner[L.nr], fly = L.fase === 'fly', P = k.pids;
    return { nr: L.nr, f: L.fase, om: Math.max(0, Math.round(L.fyr - t)), ft: fly ? Math.round(t - L.fyrt) : 0, v: b.v, m: b.m, inne: fly ? [] : P.filter(p => L.sikt[p]?.[2]), sk: fly ? Object.fromEntries(P.filter(p => L.sk[p]).map(p => [p, L.sk[p]])) : {},
      sum: Object.fromEntries(P.map(p => [p, summer(L, p) - (fly && !L.landet[p] ? L.sk[p]?.[6] || 0 : 0)])) }; // poengene røpes først når figuren har landet
  },
  mobil(k, L, pid, t) {
    const b = L.baner[L.nr], fly = L.fase === 'fly', s = L.sikt[pid], sk = L.sk[pid], land = L.landet[pid] || 0;
    return { nr: L.nr, f: L.fase, om: Math.max(0, Math.round(L.fyr - t)), ft: fly ? Math.round(t - L.fyrt) : 0, v: b.v, m: b.m, s: s || 0, sk: fly && sk ? sk : 0, land, sist: !fly || land ? L.sist[pid] || 0 : 0, sum: summer(L, pid) - (fly && !land && sk ? sk[6] : 0) };
  },
  fasit(k, L) {
    const n = k.pids.length, rekke = [...k.pids].sort((a, b) => summer(L, b) - summer(L, a) || (L.sum[a]?.[1] || 0) - (L.sum[b]?.[1] || 0)), topp = Math.max(6, summer(L, rekke[0])), gi = {};
    rekke.forEach((p, i) => { const po = summer(L, p), skutt = L.sum[p]?.[3] || 0; gi[p] = i === 0 && po ? 1000 : Math.round((skutt * 30 + 810 * po / topp) / 10) * 10; });
    return { gi, rekke: rekke.map(p => [p, summer(L, p), L.sum[p]?.[2] || 0]), m: L.baner[SALVER - 1].m, v: L.baner[SALVER - 1].v };
  },
};
