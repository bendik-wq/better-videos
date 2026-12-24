// Oppussingsfesten: riv det gamle, innred rommet, hold fest og stem. Alt skjer i én omgang med egne deler (L.f): riv, inn, fest, stem.
// Mobilen forteller bare hva den har trykket på. Serveren har pengene, prisene og hva som ligger i loppekassa.
import { TING, LOPPE, KRANGEL, LOPPEPRIS, MAKSLOPPE, UTPRIS, MAKSKRANGEL, passer } from './ting.js';
import { RIV, INN, STEM, KRONER, RIVKR, plan, megler, poeng } from './regler.js';
const SLUTT = 900, bytt = (k, L, f, t) => { L.f = f; L.t0 = Math.round(t); L.sist = L.t0; k.hendelse({ t: 'del', f }); k.apentEndret(); };
const rom = (L, p) => [L.v[p].map(i => i < 0 ? '-' : i).join(''), L.l[p].join(''), L.kg[p].map(q => q[0]).join('')], verdt = (L, p) => megler(L.v[p], L.l[p], L.kg[p].map(q => q[0]), L.tema);

function tilFest(k, L, t) {
  const pl = plan(L.rekke.length); L.per = pl.per; L.gr = pl.grupper.map(g => g.map(i => L.rekke[i]).filter(p => k.pids.includes(p))).filter(g => g.length); for (const p of k.pids) L.md[p] = verdt(L, p); bytt(k, L, 'fest', t);
}
const gruppe = (L, t) => Math.floor((t - L.t0 - SLUTT) / L.per);

export default {
  id: 'oppuss', navn: 'Oppussingsfesten', regel: 'Riv det gamle, innred rommet ditt, og inviter til fest. Så stemmer alle på det beste rommet!',
  fasitTid: 13, spenn: 2.6, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  tid: k => { const { grupper, per } = plan(k.pids.length); return Math.ceil((RIV + INN + SLUTT * 2 + grupper.length * per + STEM) / 1000) + 1; },
  start(k) {
    const L = { f: 'riv', t0: 0, sist: 0, tema: k.tilfeldig(8), rekke: k.stokk([...k.pids]), vg: {}, v: {}, kr: {}, riv: {}, l: {}, kg: {}, sendt: {}, klem: {}, md: {}, st: {}, gr: [], per: 3500 };
    for (const p of k.pids) {
      // To som passer til temaet og to helt andre i hver gruppe, fra billigst til dyrest. Alle får sitt eget utvalg, så rommene blir ulike.
      L.vg[p] = TING.map((l, g) => { const alle = k.stokk([0, 1, 2, 3, 4, 5, 6, 7]); return [...alle.filter(i => passer(i, L.tema)), ...alle.filter(i => !passer(i, L.tema)).slice(0, 2)].sort((a, b) => l[a][1] - l[b][1]); });
      L.v[p] = [-1, -1, -1, -1, -1, -1, -1]; L.kr[p] = KRONER; L.riv[p] = 0; L.l[p] = []; L.kg[p] = []; L.klem[p] = 0;
    }
    return L;
  },
  // Temaet holdes hemmelig til rivingen er ferdig. I festen og avstemningen får alle vite hvordan rommene ser ut
  apent: L => ({ f: L.f, rekke: L.rekke, ...(L.f === 'riv' ? {} : { tema: L.tema }), ...(L.f === 'fest' || L.f === 'stem' ? { rom: Object.fromEntries(L.rekke.map(p => [p, rom(L, p)])), gr: L.gr, per: L.per } : {}) }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v) || !L.v[pid]) return; const s = t - L.t0;
    if (L.f === 'riv') { if (Number.isFinite(v.r) && v.r > L.riv[pid]) L.riv[pid] = Math.round(Math.min(100, v.r, Math.max(0, s - 250) / 55)); return; } // ingen river alt på under fem og et halvt sekund
    if (L.f === 'inn') {
      if (t < L.klem[pid]) return;
      if (Number.isInteger(v.g) && v.g >= 0 && v.g < 7 && Number.isInteger(v.i) && v.i >= 0 && v.i < 4) {
        const id = L.vg[pid][v.g][v.i], nu = L.v[pid][v.g], pris = i => i < 0 ? 0 : TING[v.g][i][1], ny = nu === id ? -1 : id, koster = pris(ny) - pris(nu); if (koster > L.kr[pid]) return k.til(pid, { dyrt: 1 });
        L.kr[pid] -= koster; L.v[pid][v.g] = ny; L.klem[pid] = t + 60; L.sist = t; k.hendelse({ t: 'kjop', p: pid, g: v.g, i: ny }); return;
      }
      if (v.l === 1 && L.l[pid].length < MAKSLOPPE) {
        if (L.kr[pid] < LOPPEPRIS) return k.til(pid, { dyrt: 1 }); const fri = LOPPE.map((_, i) => i).filter(i => !L.l[pid].includes(i)), i = fri[k.tilfeldig(fri.length)];
        L.kr[pid] -= LOPPEPRIS; L.l[pid].push(i); L.klem[pid] = t + 500; L.sist = t; k.hendelse({ t: 'loppe', p: pid, i }); return k.til(pid, { loppe: i });
      }
      if (Number.isInteger(v.k) && KRANGEL[v.k] && typeof v.p === 'string' && v.p !== pid && !L.sendt[pid] && k.pids.includes(v.p) && Object.hasOwn(L.kg, v.p)) {
        if (L.kg[v.p].length >= MAKSKRANGEL) return k.til(pid, { fullt: v.p }); L.sendt[pid] = 1; L.kg[v.p].push([v.k, pid]); L.sist = t; k.hendelse({ t: 'krangel', p: pid, til: v.p, i: v.k }); k.til(v.p, { krangel: v.k, av: pid }); return k.til(pid, { sendt: v.p });
      }
      if (v.ut === 1 && L.kg[pid].length) { if (L.kr[pid] < UTPRIS) return k.til(pid, { dyrt: 1 }); L.kr[pid] -= UTPRIS; const [i] = L.kg[pid].pop(); L.klem[pid] = t + 300; k.hendelse({ t: 'ut', p: pid, i }); }
      return;
    }
    if (L.f === 'fest') { if (v.klapp === 1 && t >= L.klem[pid]) { L.klem[pid] = t + 350; k.hendelse({ t: 'klapp', p: pid }); } return; }
    if (L.f === 'stem' && typeof v.st === 'string' && v.st !== pid && k.pids.includes(v.st) && Object.hasOwn(L.v, v.st) && L.st[pid] !== v.st) { if (!L.st[pid]) k.hendelse({ t: 'stemt', p: pid }); L.st[pid] = v.st; L.sist = t; k.svart(pid); }
  },
  tikk(k, L, t) {
    const s = t - L.t0, her = k.pids.filter(k.paa);
    if (L.f === 'riv') { if (s >= RIV) { for (const p of k.pids) L.kr[p] = KRONER + Math.round(L.riv[p] / 100 * RIVKR / 10) * 10; bytt(k, L, 'inn', t); } }
    else if (L.f === 'inn') { if (s >= INN || (s > 22000 && t > L.sist + 6500 && her.length && her.every(p => L.v[p]?.every(i => i >= 0)))) tilFest(k, L, t); }
    else if (L.f === 'fest') { const g = gruppe(L, t); if (g !== L.g && L.gr[g]) { L.g = g; k.hendelse({ t: 'inn', g }); } if (g >= L.gr.length) bytt(k, L, 'stem', t); }
    else return s >= STEM || (s > 4000 && t > L.sist + 1300 && her.length > 0 && her.every(p => L.st[p]));
    return false;
  },
  tv(k, L, t) {
    const m = { f: L.f, ft: Math.round(t - L.t0) };
    if (L.f === 'riv') m.riv = Object.fromEntries(k.pids.filter(p => L.v[p]).map(p => [p, L.riv[p]]));
    if (L.f === 'inn') m.rom = Object.fromEntries(k.pids.filter(p => L.v[p]).map(p => [p, rom(L, p)]));
    if (L.f === 'fest') { const g = gruppe(L, t); m.g = g; m.u = Math.round(((t - L.t0 - SLUTT) / L.per - g) * 100) / 100; m.md = Object.fromEntries((L.gr[g] || []).filter(p => L.md[p]).map(p => [p, [L.md[p].verdi, L.md[p].ord]])); }
    if (L.f === 'stem') m.n = k.pids.filter(p => L.st[p]).length;
    return m;
  },
  mobil(k, L, pid, t) {
    const m = { f: L.f, ft: Math.round(t - L.t0) }; if (!L.v[pid]) return m;
    if (L.f === 'riv') return { ...m, r: L.riv[pid] };
    if (L.f === 'inn') return { ...m, kr: L.kr[pid], v: L.v[pid], vg: L.vg[pid], l: L.l[pid], kg: L.kg[pid], s: L.sendt[pid] ? 1 : 0, r: L.riv[pid] };
    if (L.f === 'fest') { const g = gruppe(L, t), min = L.gr.findIndex(q => q.includes(pid)); return { ...m, g, paa: L.gr[g] || [], min, md: min < g || (min === g && t - L.t0 - SLUTT - g * L.per > L.per * .4) ? [L.md[pid].verdi, L.md[pid].ord] : null }; }
    return { ...m, st: L.st[pid] || null, n: k.pids.filter(p => L.st[p]).length };
  },
  fasit(k, L) {
    const med = k.pids.filter(p => L.v[p]), md = Object.fromEntries(med.map(p => [p, verdt(L, p).verdi])), st = Object.fromEntries(med.map(p => [p, 0])); for (const p of med) if (med.includes(L.st[p])) st[L.st[p]]++;
    const flest = Math.max(0, ...Object.values(st)), best = Math.max(0, ...Object.values(md)), gi = {}, r = med.map(p => ({ p, st: st[p], md: md[p], n: md[p] || st[p] ? poeng(st[p], flest, md[p], best) : 50 })).sort((a, b) => b.n - a.n || b.md - a.md);
    const v = r[0]?.p, tap = r.length > 1 ? [...r].sort((a, b) => a.st - b.st || a.n - b.n).find(q => q.p !== v).p : null;
    for (const q of r) gi[q.p] = Math.min(1500, q.n + (L.st[q.p] === v && q.p !== v ? 50 : 0)); // den som stemte på vinneren, får litt ekstra
    return { gi, vinner: v ?? null, taper: tap, tema: L.tema, rekke: r.map(q => [q.p, q.st, q.md]) };
  },
};
