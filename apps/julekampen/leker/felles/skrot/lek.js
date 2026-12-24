// Gangen i byggelekene: bygg av skrot, prøv, stjel én del, skru om og prøv igjen. Det beste forsøket teller. Kjøres bare på serveren.
import { pakkUt } from './deler.js';
import { byggInn, nodhjelp, nyHaug, nySpiller, ofre, tilMobil, tilTv } from './verksted.js';
const INTRO = 2600, BYGG = [44000, 32000], KLAR = 3400, VIS = 4600, FRAM = 5200; // millisekunder. FRAM: så lenge må lederen vente før han får stjele
const tall = x => typeof x === 'number' && Number.isFinite(x), beste = (L, p) => { const m = L.m[p]; return m ? Math.max(...m.map(x => x ?? -1e9)) : -1e9; };

// d: id, navn, regel, tid, fasitTid, R (byggetegningen), sort (hvilke deler som er vanlige), prov(farkost, frø, trykk) → turen, meter(tur) → lengden,
// trykk(v, u, tur) → sekundet spilleren trykket på den store knappen, eller null (utelates når leken ikke har noen knapp), ferdig(tur) → når turen er over, poeng(tur) → lengden det regnes poeng av
export function lagLek(d) {
const { R, sort: SORT, meter, trykk, ferdig = b => b.tid, etter: ETTER = 1700 } = d, lager = new Map(); // ferdig regnede turer. Kan regnes ut på nytt når som helst, så de trenger ikke lagres
function tur(c, fro, tu) { const n = c + '|' + fro + '|' + (tu ?? ''); let b = lager.get(n); if (!b) { b = d.prov(pakkUt(c), fro, tu ?? null); if (lager.size > 160) lager.delete(lager.keys().next().value); lager.set(n, b); } return b; }
const rang = (k, L) => [...k.pids].sort((a, b) => beste(L, b) - beste(L, a));
const sikre = (k, L) => { for (const p of k.pids) { L.v[p] ||= nySpiller(k, L, SORT); L.m[p] ||= []; } };
function las(k, L, t) { L.f = 'klar'; L.slutt = t + KLAR; L.fr = {}; L.tu = {}; L.nede = {}; for (const p of k.pids) { nodhjelp(R, L.v[p]); L.fr[p] = 1 + k.tilfeldig(1e6); L.c[p] = tilTv(L.v[p]); } }
const ventetid = (k, L, pid, t) => { const n = k.pids.length; if (n < 2) return 0; const i = L.rang.indexOf(pid); return Math.max(0, Math.round(L.fra + (1 - Math.max(0, i) / (n - 1)) * FRAM - t)); }; // de bakerste slipper til først

return {
  id: d.id, navn: d.navn, regel: d.regel, tid: d.tid || 126, fasitTid: 11, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) { const L = { f: 'intro', r: 0, fra: 0, slutt: INTRO, v: {}, m: {}, c: {}, fr: {}, tu: {}, nede: {}, rang: [...k.pids], nr: 0, stj: [] }; sikre(k, L); return L; },
  apent: () => ({ deler: 1 }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object') return; sikre(k, L);
    if (L.f === 'fly') { const u = (t - L.t0) / 1000; if (trykk && tall(v.n) && L.tu[pid] == null && L.c[pid] != null) { const x = trykk(v, u, tur(L.c[pid], L.fr[pid])); if (x !== null) { L.tu[pid] = Math.round(x * 1000) / 1000; k.hendelse({ t: 'turbo', p: pid }); } } return; }
    if (L.f !== 'bygg') return; const q = byggInn(k, L, R, pid, v, { stjele: L.r > 0, sort: SORT, ventStjel: L.r ? ventetid(k, L, pid, t) : 1 });
    if (q?.t === 'stjal') { L.stj.push([pid, q.fra, q.id]); k.hendelse({ t: 'stjal', p: pid, fra: q.fra, id: q.id }); k.til(q.fra, { t: 'ranet', av: k.spiller(pid)?.navn || '', id: q.id }); } else if (q?.t === 'rot') k.hendelse({ t: 'rot', p: pid });
  },
  tikk(k, L, t) {
    sikre(k, L);
    if (L.f === 'intro') { if (t >= L.slutt) { L.f = 'bygg'; L.fra = t; L.slutt = t + BYGG[0]; } }
    else if (L.f === 'bygg') { const med = k.pids.filter(p => k.paa(p)); if (t >= L.slutt || (t - L.fra > 9000 && med.length && med.every(p => L.v[p].ok))) { las(k, L, t); k.hendelse({ t: 'klar' }); } }
    else if (L.f === 'klar') { const n = Math.ceil(k.pids.length / 24), i = Math.floor((KLAR - (L.slutt - t)) / 100) * n; for (const p of k.pids.slice(i, i + n)) if (L.c[p] != null) tur(L.c[p], L.fr[p]); if (t >= L.slutt) { L.f = 'fly'; L.t0 = Math.round(t); k.hendelse({ t: 'fyr' }); } } // regner ut turene litt etter litt mens det telles ned
    else if (L.f === 'fly') {
      const u = (t - L.t0) / 1000; let lengst = 0; for (const p of k.pids) { if (L.c[p] == null) continue; const b = tur(L.c[p], L.fr[p], L.tu[p]); lengst = Math.max(lengst, ferdig(b)); if (!L.nede[p] && u >= ferdig(b)) { L.nede[p] = 1; L.m[p][L.r] = meter(b); k.hendelse({ t: 'nede', p, m: meter(b) }); } }
      if (u * 1000 < lengst * 1000 + ETTER) return false; for (const p of k.pids) L.m[p][L.r] ??= L.c[p] == null ? 0 : meter(tur(L.c[p], L.fr[p], L.tu[p])); L.rang = rang(k, L); if (L.r) return true;
      L.f = 'vis'; L.slutt = t + VIS;
    } else if (t >= L.slutt) { L.f = 'bygg'; L.r = 1; L.fra = t; L.slutt = t + BYGG[1]; for (const p of k.pids) { const s = L.v[p]; s.ok = 0; s.g = Math.max(s.g, 1); s.h = [...s.h.slice(-3), ...nyHaug(k, L, SORT).slice(0, 6)]; } k.hendelse({ t: 'ombygg' }); }
    return false;
  },
  tv(k, L, t) {
    const ute = L.f === 'klar' || L.f === 'fly', P = k.pids, m = { f: L.f, r: L.r, om: L.f === 'fly' ? 0 : Math.max(0, Math.round(L.slutt - t)), c: Object.fromEntries(P.filter(p => ute ? L.c[p] != null : L.v[p]).map(p => [p, ute ? L.c[p] : tilTv(L.v[p])])) };
    if (ute) { m.fr = Object.fromEntries(P.filter(p => L.fr[p]).map(p => [p, L.fr[p]])); m.tu = L.tu; } if (L.f === 'fly') m.ft = Math.round(t - L.t0); if (L.f === 'bygg') m.ok = P.filter(p => L.v[p]?.ok); if (L.r || L.f === 'vis') m.m = Object.fromEntries(P.map(p => [p, L.m[p]?.[0] ?? 0])); return m;
  },
  mobil(k, L, pid, t) {
    const s = L.v[pid]; if (!s) return null; const m = { f: L.f, r: L.r, om: L.f === 'fly' ? 0 : Math.max(0, Math.round(L.slutt - t)) };
    if (L.f === 'bygg' || L.f === 'intro') { Object.assign(m, tilMobil(s)); if (L.r) { m.kl = s.kl; m.m = L.m[pid]?.[0] ?? 0; if (!s.kl) { m.vs = ventetid(k, L, pid, t); m.st = ofre(k, L, pid, L.rang).map(([p, c]) => [p, c, L.m[p]?.[0] ?? 0]); } } return m; }
    if (L.f === 'vis') return { ...m, m: L.m[pid]?.[0] ?? 0, pl: L.rang.indexOf(pid) + 1, n: k.pids.length };
    return { ...m, c: L.c[pid] || '', fr: L.fr[pid] || 1, tu: L.tu[pid] ?? null, ...(L.f === 'fly' ? { ft: Math.round(t - L.t0) } : {}) };
  },
  fasit(k, L) {
    for (const p of k.pids) L.m[p] ||= [0]; const rekke = rang(k, L), topp = Math.max(1, beste(L, rekke[0])), gi = {}; // de nest beste får etter lengden sin, og alle som bygde noe, får litt
    rekke.forEach((p, i) => { const m = Math.max(0, beste(L, p)); gi[p] = i === 0 && m > 0 ? 1000 : Math.round(((L.v[p]?.rort ? 80 : 0) + 780 * (m / topp) ** .9) / 10) * 10; });
    const stj = L.stj.slice(-6); return { gi, rekke: rekke.map(p => [p, ...[0, 1].map(i => L.m[p][i] ?? null)]), c: Object.fromEntries(rekke.map(p => [p, L.c[p] || ''])), stj };
  },
};
}
