import def from './server.js';
import { T, DEL } from './kat.js';
// Prøvebenken har ingen statistikk, så her får spillerne en oppdiktet en. PROV=tom prøver uten, PROV=bunn gir bare reservepremiene, PROV=lyn,bok,pech tvinger fram bestemte premier.
const { PROV } = process.env, { start } = def; let runde = 0, stat = {}; const lekk = new Set(), F = ['stj', 'tapt', 'rask', 'rett'];
def.start = k => {
  const tom = PROV === 'tom' || runde++ % 6 === 5; stat = Object.fromEntries(k.pids.map((p, i) => [p, tom ? { stj: 0, tapt: 0, rask: 0, rett: 0 } : { stj: (i * 370) % 1900, tapt: (i * 530 + 900) % 2300, rask: (i * 5 + 2) % 7, rett: (i * 3 + 4) % 11 }]));
  const L = start(Object.create(k, { stat: { value: p => stat[p] } })); if (PROV?.includes(',')) PROV.split(',').forEach((q, i) => { L.premier[i].k = q; L.premier[i].v = { kjeltring: 3240, pech: 2110, lyn: 4, bok: 9 }[q] || 0; }); return L;
};
export default {
  bot({ m, t, tilfeldig, tv, pid }) {
    if (tv) { const skal = Math.max(0, Math.min(3, Math.floor((tv.t - T.intro + T.vis) / DEL))); if (tv.a.length > skal) lekk.add(`TV-en fikk premie ${tv.a.length} for tidlig (${tv.t} ms)`); if (tv.f === 'virvel' && (tv.a.length > tv.i || Object.keys(tv).some(x => !['t', 'h', 'f', 'i', 'u', 'k', 'a'].includes(x)))) lekk.add('TV-en fikk for mye under trommevirvelen'); }
    if (m?.f === 'virvel' && (m.p || (m.mi && m.mi.i >= m.i))) lekk.add('mobilen fikk vinneren for tidlig'); void pid; void t; return tilfeldig(25) ? [] : [{ klapp: 1 }];
  },
  stunder: (process.env.STUNDER || '500,1300,3300,4400,5800,7800,9000,10400,12500,13700,15000,16000').split(',').map(Number),
  sjekk({ S, gi, nr, ok }) {
    ok(!lekk.size, [...lekk].join()); const P = S.fasit.premier, topp = Math.max(...Object.keys(gi).map(p => S.spillere[p].poeng - gi[p])); ok(P.length === 3, 'ikke tre premier'); ok(new Set(P.map(x => x.k)).size === 3 || nr === 4, 'samme premie to ganger'); const v = P.map(x => x.p).filter(Boolean); ok(new Set(v).size === v.length, 'samme vinner to ganger');
    for (const x of P) { ok(x.s >= 300 && x.s % 10 === 0 && (nr === 4 || x.s <= Math.max(300, topp * .08 + 5)), `rar premie ${x.s}`); const f = { kjeltring: 'stj', pech: 'tapt', lyn: 'rask', bok: 'rett' }[x.k]; if (f && nr !== 4) ok(stat[x.p][f] === Math.max(...Object.values(stat).map(q => q[f])) && x.v > 0 && x.v === stat[x.p][f], `uverdig vinner av ${x.k}`); }
    ok(Object.values(gi).reduce((a, b) => a + b, 0) === P.reduce((a, x) => a + (x.p in gi ? x.s : 0), 0), 'poengene stemmer ikke med premiene'); void F;
  },
};
