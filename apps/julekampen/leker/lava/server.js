// Lavahuset: alle bygger et hus for hundre kroner. Så nyser vulkanen, og huset som står lengst i lavaen, vinner. Alle har dessuten ei lavabombe å gi bort.
import { BOMBE, BYGG, FLY, TOM, UT, bombe, kode, lovlig, nyttHus, steg, ute } from './hus.js';
const DT = .1, NOD = 'ps....pp....ps................'; // nødhytta til dem som aldri rakk å bygge
const inne = (k, L) => k.pids.filter(p => L.hus[p] && !L.hus[p].ut), klem = (x, a, b) => Math.max(a, Math.min(b, x));

function start(k, L, t) {
  L.f = 'ut'; L.s = t; L.n = 0; const med = k.pids.filter(p => L.hus[p]);
  for (const p of med) { const h = L.hus[p]; if (h.t === TOM) { h.t = NOD; h.nod = 1; } h.c = nyttHus(h.t); h.frys = 0; h.kj = 0; h.trykk = 0; }
  const kast = k.stokk(med.length > 1 ? med.filter(p => L.hus[p].maal || k.paa(p)) : []).map(fra => [fra, L.hus[fra].maal || k.stokk(med.filter(p => p !== fra))[0]]); if (med.length === 1) kast.push([null, med[0]]);
  L.bomber = kast.map(([fra, til], i) => ({ fra, til, t: Math.round((8 + (i + k.rnd() * .7) * 7.5 / kast.length) * 10) / 10, f: 0 }));
}
export default {
  id: 'lava', navn: 'Lavahuset', regel: 'Bygg et hus for pengene du har. Så kommer lavaen. Huset som står lengst, vinner!',
  tid: 78, fasitTid: 10, spenn: 0, antall: 1, minSpillere: 1, hz: 10, mobilHver: 2,
  start(k) {
    const best = [...k.pids].sort((a, b) => k.spiller(b).poeng - k.spiller(a).poeng);
    // Er det mange med, får hver bare åtte å velge blant, men de tre øverste på stillingen er alltid med
    return { f: 'bygg', s: BYGG + BOMBE, n: 0, bomber: [], ko: [], hus: Object.fromEntries(k.pids.map(p => { const andre = best.filter(q => q !== p); return [p, { t: TOM, klar: 0, maal: null, hei: null, ut: 0, av: null, kand: andre.length <= 8 ? andre : [...andre.slice(0, 3), ...k.stokk(andre.slice(3)).slice(0, 5)] }]; })) };
  },
  apent: () => ({}),
  inn(k, L, pid, v, t) {
    const h = L.hus[pid]; if (!h || !v || typeof v !== 'object') return;
    if (L.f === 'bygg') {
      const om = L.s - t; if ('b' in v && !h.klar && om > BOMBE - 250) { const ny = lovlig(v.b); if (ny !== null) h.t = ny; }
      if (v.klar === 1 && h.t !== TOM) h.klar = 1; if (v.klar === 0 && om > BOMBE + 1500) h.klar = 0;
      if (typeof v.m === 'string' && h.kand.includes(v.m)) h.maal = v.m; return;
    }
    if (v.p === 1 && (!h.ut || h.hei)) h.trykk = Math.min(3, h.trykk + 1);
    if (typeof v.hei === 'string' && h.ut && !h.hei && v.hei !== pid && Object.hasOwn(L.hus, v.hei) && !L.hus[v.hei].ut) h.hei = v.hei;
  },
  tikk(k, L, t) {
    if (L.f === 'bygg') {
      if (L.s - t <= BOMBE) for (const p of k.pids) if (L.hus[p]) L.hus[p].klar = 1;
      const her = k.pids.filter(p => L.hus[p] && k.paa(p)); if (her.length && t > 4000 && L.s > t + 2600 && her.every(p => { const h = L.hus[p]; return h.klar && (h.maal || !h.kand.length); })) L.s = t + 2600; // alle er klare: ingen grunn til å vente
      if (t >= L.s) start(k, L, t); return false;
    }
    if (L.slutt) return t > L.slutt + 2600;
    while (!L.slutt && (L.n + 1) * DT * 1000 <= t - L.s) {
      const u = Math.round(++L.n * DT * 10) / 10, naa = inne(k, L);
      for (const p of k.pids) { const h = L.hus[p]; if (!h?.trykk) continue; const til = h.ut ? L.hus[h.hei] : h; h.trykk--; if (til && !til.ut) til.kj = Math.min(1, til.kj + (h.ut ? .05 : .12)); }
      for (const b of L.bomber) { // ei bombe til en som alt er ute, finner seg et annet hus
        if (!b.f && u >= b.t) { let til = b.til; if (!naa.includes(til)) til = k.stokk(naa.filter(p => p !== b.fra))[0]; b.f = 1; if (!til) { b.f = 2; continue; } b.til = til; k.hendelse({ t: 'kast', p: til, id: L.bomber.indexOf(b) }); }
        if (b.f === 1 && u >= b.t + FLY) { b.f = 2; const h = L.hus[b.til]; if (!h || h.ut) continue; const [x, borte] = bombe(h); h.av = b.fra; h.avT = u; for (const [q, a, i] of borte) k.hendelse({ t: 'smelt', p: b.til, k: q, x: a, i }); h.treff = { t: 'treff', p: b.til, fra: b.fra, x }; k.til(b.til, { t: 'bombe', fra: b.fra }); }
      }
      for (const p of naa) {
        const h = L.hus[p]; for (const [q, x, i] of steg(h, u, DT, h.kj)) k.hendelse({ t: 'smelt', p, k: q, x, i }); h.kj = Math.max(0, Math.round((h.kj * .9 - .004) * 1000) / 1000); for (const s of h.c) for (const q of s) q[1] = Math.round(q[1] * 1000) / 1000;
        if (ute(h, u)) { h.ut = u; if (h.avT && u - h.avT < 1.6) { if (h.av) L.ko.push([h.av, p]); } else h.av = null; if (h.treff) h.treff.ko = 1; k.hendelse({ t: 'ute', p }); }
        if (h.treff) { k.hendelse(h.treff); h.treff = null; }
      }
      const igjen = inne(k, L); L.u = u; for (const p of k.pids) { const h = L.hus[p]; if (h?.ut && h.hei && L.hus[h.hei]?.ut && igjen.length > 1) h.hei = null; } if (igjen.length <= (k.pids.length > 1 ? 1 : 0) || u >= UT) L.slutt = Math.round(t);
    }
    return false;
  },
  tv(k, L, t) {
    const med = k.pids.filter(p => L.hus[p]); if (L.f === 'bygg') return { f: 'bygg', s: Math.max(0, Math.round(L.s - t)), ut: {}, hus: Object.fromEntries(med.map(p => [p, kode(nyttHus(L.hus[p].t)) + L.hus[p].klar + (L.hus[p].maal ? 1 : 0)])) };
    return { f: 'ut', u: L.u || 0, ...(L.slutt ? { slutt: 1 } : {}), hus: Object.fromEntries(med.map(p => [p, kode(L.hus[p].c) + Math.round(L.hus[p].kj * 9)])), ut: Object.fromEntries(med.filter(p => L.hus[p].ut).map(p => [p, L.hus[p].ut])) };
  },
  mobil(k, L, pid, t) {
    const h = L.hus[pid]; if (!h) return null; if (L.f === 'bygg') return { f: 'bygg', s: Math.max(0, Math.round(L.s - t)), b: h.t, k: h.klar, m: h.maal, kand: h.kand.filter(p => k.pids.includes(p)) };
    const l = inne(k, L); return { f: 'ut', u: L.u || 0, c: kode(h.c), ut: h.ut, av: h.av, hei: h.hei, vant: L.slutt && !h.ut ? 1 : 0, slutt: L.slutt ? 1 : 0, n: k.pids.length > 1 ? l.length : 0, inne: h.ut && !L.slutt ? l.slice(0, 8) : [] };
  },
  fasit(k, L) {
    const med = k.pids.filter(p => L.hus[p]); if (L.f === 'bygg') start(k, L, L.s); const slutt = L.u || .1, tid = p => L.hus[p].ut || slutt + (inne(k, L).length ? .1 : 0), rekke = med.map(p => [p, Math.round(tid(p) * 10) / 10]).sort((a, b) => b[1] - a[1]), n = rekke.length, topp = rekke[0]?.[1] || 1, vinnere = rekke.filter(q => q[1] === topp).map(q => q[0]), gi = {};
    for (const [p, s] of rekke) {
      const foran = rekke.filter(q => q[1] > s).length, h = L.hus[p]; let g = n === 1 ? 200 + 900 * klem((s - 8) / 17, 0, 1) : !foran ? (vinnere.length > 1 ? 900 : 1100) : 100 + 720 * (.86 * (1 - foran / Math.max(1, n - 1)) + .14 * (s / topp) ** 2);
      if (h.nod) g *= .3; g += 100 * L.ko.filter(q => q[0] === p).length + (h.hei && vinnere.includes(h.hei) ? 50 : 0); gi[p] = Math.min(1500, Math.round(g / 10) * 10);
    }
    return { gi, vinnere, rekke, u: slutt, ko: L.ko, hus: Object.fromEntries(med.map(p => [p, kode(L.hus[p].c)])) };
  },
};
