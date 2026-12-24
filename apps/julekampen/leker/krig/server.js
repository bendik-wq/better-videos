// Snøkrigen: et lite strategispill i fem runder. Alle gir én hemmelig ordre samtidig: angrip et naboland, bygg mur, eller tilby fred.
// Fasene (L.f): vis → fem ganger ordre og slag → slutt. Reglene ligger i regler.js, og L.plan er regien TV-en følger.
// Hemmelig til slaget begynner: L.ord. TV-en får bare vite hvem som har gitt ordre.
import { RUNDER, T, TREFF, antallLand, pakk, rangering, toppene, ulik } from './kart.js';
import { avgjor, delUtFarger, lagBrett, lagPlan, landpoeng, mulige, nabospillere, R } from './regler.js';

const start = (L, f, t, varer) => { L.f = f; L.fra = Math.round(t); L.til = Math.round(t + varer); }, sum = l => l.reduce((a, b) => a + b, 0);
function nyRunde(k, L, t, r) { L.r = r; L.ord = {}; L.sist = 0; L.plan = null; L.nytt = {}; start(L, 'ordre', t, r ? T.ordre : T.forst); k.hendelse({ t: 'runde', r }); }
function slaget(k, L, t) {
  const her = new Set(k.pids), res = avgjor(L.K, L.pl.map((p, i) => her.has(p) && L.ord[i] || null), k.rnd, { siste: L.r === RUNDER - 1 }), plan = lagPlan(res, L.K);
  for (const i of Object.keys(L.ord)) if (L.ord[i].storm) L.brukt[i] = 1; res.po.forEach((x, i) => { L.po[i] += x; }); nyheter(L, res, plan.pl); L.foer = L.K; L.K = res.K; L.plan = plan.pl; start(L, 'slag', t, plan.slutt);
}
// Det hver spiller får vite på mobilen, i samme øyeblikk som TV-en viser det: [ms, hva, hvem, tall]
function nyheter(L, res, pl) {
  const ut = L.nytt = {}, si = (p, u, hva, hvem = -1, n = 0) => { (ut[p] ||= []).push([Math.round(u), hva, hvem, n]); }, minnes = (p, q, hva) => { if (p >= 0 && q >= 0) (L.hist[p] ||= {})[q] = hva; };
  for (const q of pl) {
    const u = q.a + q.v * (q.k === 'slag' ? TREFF + .06 : .35);
    if (q.k === 'fred') { for (const [a, b] of q.fr) { si(a, u, 'fred', b); si(b, u, 'fred', a); minnes(a, b, 'f'); minnes(b, a, 'f'); L.fred[a]++; L.fred[b]++; } for (const [a, b] of q.ti) { si(a, u, 'nei', b); minnes(a, b, 'n'); } for (const [p, h] of res.murer) if (!res.slag.some(b => b.h === h)) si(p, u, 'mur'); }
    for (const b of q.sl || []) { for (const [p, , , storm, svik] of b.av) { if (svik) { si(p, u - 300, 'svik', b.o, R.stjel); si(b.o, u - 300, 'sveket', p, R.stjel); minnes(b.o, p, 's'); L.svik[p]++; L.flytt.push([L.pl[b.o], L.pl[p], R.stjel]); } else minnes(b.o, p, 'a'); if (b.w === p) { si(p, u, 'tok', b.o, b.g); L.tok[p]++; } else si(p, u, storm === 2 ? 'smelt' : b.w >= 0 ? 'forsent' : 'bom', b.w >= 0 ? b.w : b.o); }
      if (b.o >= 0) b.w >= 0 ? si(b.o, u + 1, 'mistet', b.w) : si(b.o, u + 1, 'holdt', b.av[0][0], b.ho ? R.holdt : 0); for (const [p, h] of b.bo) if (h < 0) si(p, u + 500, 'pirat'); }
    if (q.k === 'nye') { const n = {}; for (const [h, x] of q.ny) { const p = res.K.e[h]; n[p] = (n[p] || 0) + x; } for (const p in n) si(p, u, 'nye', -1, n[p]); }
  } for (const p in ut) ut[p].sort((a, b) => a[0] - b[0]);
}
const poengene = L => { const land = antallLand(L.K.e, L.pl.length); return landpoeng(land, toppene(L.K.e, L.K.s, L.pl.length)).map((x, i) => Math.max(50, Math.min(1500, x + L.po[i]))); };

export default {
  id: 'krig', navn: 'Snøkrigen', regel: 'Ta land, inngå fred eller svik naboen. Den som har mest land til slutt, vinner Julelandet!',
  tid: Math.ceil((T.vis + T.forst + (RUNDER - 1) * T.ordre + RUNDER * 10400 + T.slutt) / 1000), fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) {
    const pl = k.stokk(k.pids), n = pl.length, K = lagBrett(n, k.rnd), null_ = () => Array(n).fill(0), L = { f: '', fra: 0, til: 0, r: -1, pl, fa: delUtFarger(K, n, ulik), K, foer: K, ord: {}, brukt: {}, sist: 0, plan: null, nytt: {}, hist: {}, po: null_(), fred: null_(), svik: null_(), tok: null_(), flytt: [] }; start(L, 'vis', 0, T.vis); return L;
  },
  apent: L => ({ hex: L.K.hex, pl: L.pl, fa: L.fa }),
  inn(k, L, pid, v, t) {
    if (L.f !== 'ordre' || !v || typeof v !== 'object' || Array.isArray(v)) return; const i = L.pl.indexOf(pid); if (i < 0) return; let o = null; const { K } = L;
    if (v.k === 'angrip' && Number.isInteger(v.h) && mulige(K, i).some(m => m.h === v.h)) o = { k: 'angrip', h: v.h, storm: v.storm === 1 && !L.brukt[i] ? 1 : 0 };
    if (v.k === 'mur' && (K.bo[i] < 0 || (Number.isInteger(v.h) && K.e[v.h] === i))) o = { k: 'mur', h: K.bo[i] < 0 ? -1 : v.h };
    if (v.k === 'fred' && Number.isInteger(v.p) && nabospillere(K, i).includes(v.p)) o = { k: 'fred', p: v.p };
    if (!o) return; if (!L.ord[i]) k.hendelse({ t: 'klar', p: i }); L.ord[i] = o; L.sist = Math.round(t);
  },
  tikk(k, L, t) {
    if (L.f === 'vis') { if (t >= L.til) nyRunde(k, L, t, 0); return false; }
    if (L.f === 'ordre') { const her = k.pids.filter(k.paa), u = t - L.fra; if (t >= L.til || (u > T.minst && t > L.sist + T.naade && her.length && her.every(p => L.ord[L.pl.indexOf(p)]))) slaget(k, L, t); return false; }
    if (L.f === 'slag') { if (t < L.til) return false; if (L.r < RUNDER - 1) nyRunde(k, L, t, L.r + 1); else start(L, 'slutt', t, T.slutt); return false; }
    return t >= L.til;
  },
  tv(k, L, t) {
    const K = L.f === 'slag' ? L.foer : L.K, m = { f: L.f, ig: Math.max(0, Math.round(L.til - t)), tot: L.til - L.fra, r: L.r, e: pakk(K.e), s: K.s.join(''), sk: K.sk, bo: K.bo, sp: K.skip.map((x, i) => K.bo[i] < 0 ? [i, x] : 0).filter(Boolean) };
    if (L.f === 'ordre') m.klar = Object.keys(L.ord).map(Number); if (L.f === 'slag') { m.u = Math.round(t - L.fra); m.pl = L.plan; } return m;
  },
  mobil(k, L, pid, t) {
    const i = L.pl.indexOf(pid); if (i < 0) return null; const K = L.f === 'slag' ? L.foer : L.K, m = { f: L.f, ig: Math.max(0, Math.round(L.til - t)), tot: L.til - L.fra, r: L.r, i, e: pakk(K.e), s: K.s.join(''), sk: K.sk, bo: K.bo, sp: K.skip.map((x, q) => K.bo[q] < 0 ? [q, x] : 0).filter(Boolean), sb: L.brukt[i] ? 1 : 0, hi: L.hist[i] || {} }, o = L.ord[i]; if (o) m.o = o;
    if (L.f === 'ordre') m.n = k.pids.filter(p => k.paa(p) && !L.ord[L.pl.indexOf(p)]).length; if (L.f === 'slag' || L.f === 'slutt') m.ny = (L.nytt[i] || []).filter(q => L.f === 'slutt' || t - L.fra >= q[0]); return m;
  },
  fasit(k, L) {
    const land = antallLand(L.K.e, L.pl.length), po = poengene(L), gi = {}, her = new Set(k.pids), alle = rangering(L.K.e, L.K.s, L.pl.length).map(q => q.p).filter(i => her.has(L.pl[i])), topper = toppene(L.K.e, L.K.s, L.pl.length); for (const i of alle) gi[L.pl[i]] = po[i];
    const topp = l => { const b = alle.slice().sort((x, y) => l[y] - l[x])[0]; return b !== undefined && l[b] ? [L.pl[b], l[b]] : null; };
    return { gi, e: pakk(L.K.e), s: L.K.s.join(''), bo: L.K.bo, rekke: alle.map(i => [L.pl[i], land[i]]), konge: topper.filter(i => her.has(L.pl[i])).map(i => L.pl[i]), svik: topp(L.svik), fred: topp(L.fred), tok: topp(L.tok), flytt: L.flytt.filter(q => her.has(q[0]) && her.has(q[1])) };
  },
};
