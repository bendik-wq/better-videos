// Reinsdyrløpet: velg et reinsdyr og en innsats, og få løpet din vei med en gulrot, en snøball og heiarop. Serveren kjører løpet, bildene følger etter.
import { SVERRE, KAKE, MOSE, TAKT, SLARK, KLAR, virksom } from './dyr.js';
import { LENGDE, KROPP, N, TUER, BREMS, felt, kurve, bidrag, varer, finnOdds, trekkPlan, glatt, klem } from './lop.js';
import { innsatser } from '../felles/innsats.js';

export const VELG = 15000, MINST = 9000, SPURT = 31, LAS = 8; // ms til å velge, korteste valgtid, meter fra mål der kastene stopper og der heiaropene stopper
const FLUKT = .55, HEI = .8, r2 = x => Math.round(x * 100) / 100, tom = () => Array(N).fill(0); // sekunder en gulrot er i lufta, meter alle heiaropene er verdt til sammen
// Ett kast skal synes godt, men ikke avgjøre alene. Jo flere som er med, jo mindre er hvert kast verdt, og et dyr som alt er mett (eller full av snø), får mindre av neste.
const kraft = n => klem(4.4 / n, .3, .8);
// Virkningen av et kast, s sekunder etter treffet: en tydelig spurt (eller brems) med en gang, og så går mesteparten tilbake. Litt blir igjen til mål.
const virkning = (q, s) => q === 'g' ? 1.75 * glatt(s / 1.4) - 1.3 * glatt((s - 1.4) / 3.4) : -(1.5 * glatt(s / .9) - 1.1 * glatt((s - .9) / 3.4));
const heltall = (v, n) => Number.isInteger(v) && v >= 0 && v < n;

function hvor(L, d, t) { let x = felt(t) + kurve(L.plan[d].P, t) + L.d0[d]; for (const h of L.skjer) if (h[0] === d) x += bidrag(h[1], t - h[2], h[3]); for (const h of L.kast) if (h[0] === d) x += h[3] * virkning(h[1], t - h[2]); return x; }
const stilling = L => [...L.rekke, ...[...Array(N).keys()].filter(d => !L.mal[d]).sort((a, b) => L.x[b] - L.x[a])];

export default {
  id: 'rein', navn: 'Reinsdyrløpet', regel: 'Sats på et reinsdyr. Under løpet har du én gulrot, én snøball og en stemme å heie med!',
  risiko: true, tid: 58, fasitTid: 10, spenn: 0, antall: 2, minSpillere: 2, hz: 12, mobilHver: 3,
  start(k) {
    const o = finnOdds(k.rnd, k.stokk), sist = [...k.pids].sort((a, b) => k.spiller(a).poeng - k.spiller(b).poeng)[0];
    return { nr: k.q, del: 0, t0: 0, slutt: VELG, odds: o.odds, plan: trekkPlan(k.rnd, o.form), tuer: TUER.map(x => r2(x + k.rnd() * 7 - 3.5)), gull: sist, // den som ligger sist, får en gullgulrot
      sp: Object.fromEntries(k.pids.map(p => [p, { d: -1, s: 0, sum: innsatser(k, p), g: 1, b: 1, sist: 0, hk: 0, hm: 0, ht: 0 }])),
      t: 0, f: 1, x: tom(), v: tom(), d0: tom(), mett: tom(), sno: tom(), skjer: [], kast: [], mal: tom(), rekke: [], tet: -1, tetT: 0, las: 0, foto: 0, frys: 0, forst: 0, spurt: 0, forbi: 0, ut: tom() }; // forbi: hvilke mosetuer Mosefnys har passert, ut: farten over streken
  },
  apent: L => ({ nr: L.nr, odds: L.odds, tuer: L.tuer, gull: L.gull }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object') return;
    if (L.del === 0) {
      const d = heltall(v.d, N), s = heltall(v.s, 3); if (!d && !s) return; if (d) p.d = v.d; if (s) p.s = v.s;
      if (p.d >= 0) { k.svart(pid); L.slutt = Math.min(VELG, Math.max(L.slutt, t + 3000)); if (k.pids.every(q => !k.paa(q) || L.sp[q]?.d >= 0)) L.slutt = Math.min(L.slutt, Math.max(MINST, t + 3000)); } // har alle valgt, starter vi litt før
      return;
    }
    if (L.del !== 2 || L.las) return;
    if (!L.spurt) for (const q of ['g', 'b']) if (heltall(v[q], N) && p[q] && !L.mal[v[q]]) { // kast: g er gulrot, b er snøball
      const d = v[q], gull = q === 'g' && L.gull === pid, tell = q === 'g' ? L.mett : L.sno, m = kraft(k.pids.length) * (q === 'g' ? (gull ? 2 : 1) * (d === KAKE ? 1.4 : 1) : .85 * (d === SVERRE ? .4 : 1)) / (1 + .6 * tell[d]);
      p[q] = 0; tell[d]++; L.kast.push([d, q, r2(L.t + FLUKT), r2(m)]); k.hendelse({ t: q === 'g' ? 'gulrot' : 'snoball', p: pid, d, ...(gull ? { gull: 1 } : {}) });
      const n = k.pids.filter(a => a !== pid && L.sp[a]?.d === d && k.paa(a)); if (n.length < 12) for (const a of n) k.til(a, { t: q === 'g' ? 'hjelp' : 'snodd', p: pid }); // de som har satset på dyret, kjenner det i hånda
      return;
    }
    if (v.hei === 1 && p.d >= 0) { // heiarop teller når de kommer jevnt, én gang per slag. Da spiller det ingen rolle om nettet er tregt, og å hamre løs hjelper ikke
      const takt = TAKT[L.spurt], a = t - p.sist; p.sist = t; if (Math.abs(a - takt) > SLARK) { p.hk = a > takt * 1.6 && a < takt * 2.4 ? p.hk >> 1 : 0; return; }
      p.hk++; p.hm = Math.max(p.hm, p.hk); p.ht = t; if (!L.mal[p.d]) L.d0[p.d] += HEI / k.pids.length / 34; if (p.hk % 8 === 0) k.hendelse({ t: 'rop', p: pid, d: p.d, n: p.hk });
    }
  },
  tikk(k, L, t, dt) {
    if (L.del === 0) { if (t >= L.slutt) { L.del = 1; L.t0 = t; k.hendelse({ t: 'klar' }); } return; }
    if (L.del === 1) { if (t < L.t0 + KLAR) return; L.del = 2; L.t0 = t; k.hendelse({ t: 'start' }); return; }
    if (L.frys > 0) { L.frys -= dt; if (L.frys <= 0) L.f = 1; return; } // målfotoet: alt står stille
    const fra = L.t, s = dt / 1000 * L.f, lt = L.t += s, igjen = [];
    for (let d = 0; d < N; d++) { // det planen sier skal skje, begynner når tiden er inne, eller når Mosefnys er framme ved tua
      const e = L.plan[d].e; for (let i = e.length - 1; i >= 0; i--) { const [q, n] = e[i]; if (q === 'mose' ? L.x[d] < L.tuer[n] - BREMS : lt < n || L.skjer.some(h => h[0] === d && lt < h[2] + varer(h[1]) + .6)) continue; e.splice(i, 1); if (L.mal[d]) continue; const v = klem((hvor(L, d, lt) - hvor(L, d, lt - .3)) / .3, 4, 8.5); L.skjer.push([d, q, r2(lt), r2(v)]); k.hendelse({ t: q, d, ...(q === 'mose' ? { i: n } : {}) }); }
    }
    for (let i = 0; i < L.tuer.length; i++) if (!(L.forbi & 1 << i) && L.x[MOSE] > L.tuer[i] - BREMS) { L.forbi |= 1 << i; if (!L.skjer.some(h => h[1] === 'mose' && lt - h[2] < .5)) k.hendelse({ t: 'forbi', d: MOSE, i }); } // gikk rett forbi maten!
    for (let d = 0; d < N; d++) {
      const x0 = L.x[d]; let x; if (L.mal[d]) { const m = 8 + d * .55; x = LENGDE + m * (1 - Math.exp(-(lt - L.mal[d]) * L.ut[d] / m)); } else x = Math.max(x0, hvor(L, d, lt));
      if (!L.mal[d] && x >= LENGDE) { L.mal[d] = fra + (LENGDE - x0) / Math.max(1e-6, x - x0) * s; igjen.push(d); }
      L.v[d] = s > 0 ? (x - x0) / s : L.v[d]; L.x[d] = x;
    }
    for (const d of igjen.sort((a, b) => L.mal[a] - L.mal[b])) { L.rekke.push(d); L.ut[d] = klem(L.v[d], 5, 9); k.hendelse({ t: 'mal', d, n: L.rekke.length }); }
    const st = stilling(L), forst = L.x[st[0]];
    if (!L.spurt && forst > LENGDE - SPURT) { L.spurt = 1; k.hendelse({ t: 'spurt', d: st[0] }); }
    if (lt > 2.5 && !L.rekke.length && st[0] !== L.tet && L.x[st[0]] - L.x[st[1]] > .25 && t > L.tetT + 900) { if (L.tet >= 0) k.hendelse({ t: 'tet', d: st[0] }); L.tet = st[0]; L.tetT = t; }
    if (!L.las && forst > LENGDE - LAS) { // nå er det for sent å blande seg inn, og da vet vi også om det blir målfoto
      L.las = 1; const tid = [...Array(N).keys()].map(d => { let u = lt; while (hvor(L, d, u) < LENGDE && u < lt + 6) u += .02; return u; }).sort((a, b) => a - b); L.foto = (tid[1] - tid[0]) * 7.3 < KROPP / 2 ? 1 : 0; k.hendelse({ t: 'las', foto: L.foto });
    }
    if (L.las && !L.rekke.length) L.f = L.foto ? klem((LENGDE - forst) / 7, .24, 1) : klem((LENGDE - forst) / 4, .55, 1); // sakte film inn mot streken
    if (igjen.length && L.rekke.length === igjen.length) { L.forst = t; if (L.foto) { L.frys = 2100; L.f = 0; k.hendelse({ t: 'foto', d: L.rekke[0] }); } else L.f = 1; }
    L.kast = L.kast.filter(h => { if (lt < h[2] + 5) return true; L.d0[h[0]] += h[3] * virkning(h[1], 99); return false; });
    if (L.rekke.length) return L.rekke.length === N ? (L.ferdig ||= t) && t > Math.max(L.ferdig + 700, L.forst + 3200) : t > L.forst + 7000;
  },
  // x: meter fra start, v: fart, s: hva dyret driver med (m spiser, n snubler, b bykser), f: hvor fort tiden går, hei: de som heier akkurat nå, p: hva alle har satset på
  tv(k, L, t) {
    const lt = L.t, ut = { d: L.del, i: Math.max(0, Math.round(L.del === 0 ? L.slutt - t : L.del === 1 ? L.t0 + KLAR - t : 0)), p: Object.fromEntries(k.pids.filter(p => L.sp[p]?.d >= 0).map(p => [p, L.del ? L.sp[p].d : [L.sp[p].d, virksom(L.sp[p].sum[L.sp[p].s], L.odds[L.sp[p].d])]])) };
    if (L.del < 2) return ut; const s = Array(N).fill('-'); for (const [d, q, a] of L.skjer) if (lt < a + varer(q)) s[d] = { mose: 'm', snubl: 'n', byks: 'b' }[q];
    return { ...ut, x: L.x.map(r2), v: L.v.map(v => Math.round(v * 10) / 10), f: L.frys > 0 ? 0 : r2(L.f), s: s.join(''), r: stilling(L).join(''), n: L.rekke.length, las: L.las, foto: L.foto, spurt: L.spurt, hei: k.pids.filter(p => L.sp[p] && L.sp[p].ht && t - L.sp[p].ht < 900) };
  },
  mobil(k, L, pid, t) {
    const p = L.sp[pid]; if (!p) return null; if (L.del === 0) return { d: 0, i: Math.max(0, Math.round(L.slutt - t)), dyr: p.d, s: p.s, sum: p.sum };
    const st = stilling(L); return { d: L.del, dyr: p.d, s: p.s, sum: p.sum, g: p.g, b: p.b, k: p.hk, takt: TAKT[L.spurt], spurt: L.spurt, las: L.las, foto: L.foto, st: st.join(''), n: L.rekke.length, x: r2(p.d < 0 ? 0 : klem(L.x[p.d] / LENGDE)), bak: p.d < 0 ? 0 : r2(L.x[st[0]] - L.x[p.d]) };
  },
  fasit(k, L) {
    const rekke = stilling(L), gi = {}, valg = {};
    for (const pid of k.pids) { const p = L.sp[pid]; if (!p || p.d < 0) { gi[pid] = 0; continue; } const o = L.odds[p.d], sum = virksom(p.sum[p.s], o), pl = L.del < 2 ? 1 : rekke.indexOf(p.d); gi[pid] = pl === 0 ? Math.round(sum * (o - 1) / 10) * 10 : pl === 1 ? 0 : -sum; valg[pid] = [p.d, sum, p.hm]; }
    const a = L.mal[rekke[0]], b = L.mal[rekke[1]];
    return { gi, rekke, odds: L.odds, valg, foto: L.foto, tid: a ? Math.round(a * 100) / 100 : 0, cm: a && b ? Math.max(1, Math.round((b - a) * 730)) : 0, nr: L.nr };
  },
};
