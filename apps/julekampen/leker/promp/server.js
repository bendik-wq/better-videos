// Promperaketten: fôr dyret fullt av gass, og slipp den ut jevnt. Serveren teller biter, ruller terningen når magen er for full, og regner ut høyden.
import { dyrene, kjeledyr, nyAdopsjon, adopsjonInn, adopsjonFerdig, delUtResten, stell } from '../felles/dyr/dyr.js';
import { ADOPSJON, FOR, KLAR, PROMP, SLUTT, MAT, FULL, STARTGASS, GULLTID, GULLNAAR, HALV, DUETT, TAP, IMMUN, TREFFTAK, SKYER, klem, startverdier, bit, fare, prosent, stripa, inni, poeng } from './regler.js';
const alleHar = k => k.pids.length > 0 && k.pids.every(p => kjeledyr(k, p)), GRENSE = .34; // GRENSE: så mye må ventilen flytte seg på 0,4 s før det skvetter
function tilFor(k, L, t) {
  delUtResten(k); L.f = 'for'; L.t0 = t; L.dyr = dyrene(k); const a = k.tilfeldig(MAT.length); L.gull = [a, (a + 1 + k.tilfeldig(MAT.length - 1)) % MAT.length];
  k.hendelse({ t: 'for' }); k.apentEndret();
}
// Magen til en spiller. Lages første gang den trengs, så ingen kan mangle
const mage = (L, p) => L.m[p] ||= { g: STARTGASS, v: startverdier(), nr: 0, n: 0, i: -1, over: 0, topp: 0, smell: 0, gt: 0, spist: MAT.map(() => 0), liv: 3, sist: 0 };
function flyver(k, L, p) {
  const m = mage(L, p); return L.p[p] ||= { fro: Math.round(k.rnd() * 628) / 100, o: 0, rort: 0, hist: [0, 0, 0, 0, 0], g: m.g, g0: m.g, s: 0, j: .6, st: 0, tom: 0, im: 0, tr: 0, sk: SKYER, sv: 0, inne: 0, tid: 0, skv: 0, best: 0, hit: 0, duo: 0 };
}
function tilKlar(k, L, t) { L.f = 'klar'; L.t0 = t; for (const p of k.pids) flyver(k, L, p); k.hendelse({ t: 'klar' }); k.apentEndret(); }
const farge = (L, p) => { const s = mage(L, p).spist, m = Math.max(...s); return m ? s.indexOf(m) : 0; };
const kanTreffes = (L, q, t) => q && !q.tom && q.s > .02 && t >= q.im && q.tr < TREFFTAK;
// De man kan prompe på: nærmest over først, så nærmest under
function rivaler(k, L, pid, t) { const jeg = L.p[pid].s, l = k.pids.filter(p => p !== pid && L.p[p] && !L.p[p].tom && L.p[p].s > .02 && L.p[p].tr < TREFFTAK).map(p => [p, L.p[p].s]); return [...l.filter(x => x[1] >= jeg).sort((a, b) => a[1] - b[1]), ...l.filter(x => x[1] < jeg).sort((a, b) => b[1] - a[1])].slice(0, 4); }

function fly(k, L, p, t, dt) {
  const q = L.p[p], ft = t - L.t0, b = stripa(q.fro, ft); if (q.tom || dt <= 0) return;
  const o = q.rort ? q.o : ft > 2500 ? .13 : 0, d = Math.abs(o - q.hist[0]), fart = d / .4; q.hist = [...q.hist.slice(1), o]; // den som aldri rører mobilen, får en liten siveprompe
  const mal = 1 - klem((fart - .34) / .7); q.j += (mal - q.j) * (mal < q.j ? .45 : .13);
  if (q.rort && ft > 700 && d > GRENSE && t >= q.sv) { q.sv = Math.round(t + 1500); q.g = Math.max(0, q.g - q.g0 * .05); q.j = .1; q.st = 0; q.skv++; k.hendelse({ t: 'skvett', p }); k.til(p, { skvett: 1 }); }
  if (o > .025) {
    const inn = inni(o, b), bruk = Math.min(q.g, q.g0 / 23000 * dt * (.14 + .86 * o / b)), eff = .2 + .8 * inn * (.3 + .7 * q.j);
    if (inn >= .7 && q.j > .55) { q.st = Math.min(DUETT + 1200, q.st + dt); q.inne += dt; } else q.st = Math.max(0, q.st - dt * 2.2);
    const duett = q.st >= DUETT; if (duett && !q.duo) k.hendelse({ t: 'duett', p }); q.duo = duett ? 1 : 0;
    q.g -= bruk; q.s += bruk / FULL * eff * (duett ? 1.3 : 1) * .78; q.best = Math.max(q.best, q.s);
  } else { q.st = Math.max(0, q.st - dt * 2.2); q.duo = 0; }
  q.tid += dt; for (const f of ['g', 's', 'j', 'st', 'inne', 'tid', 'best']) q[f] = Math.round(q[f] * 1e4) / 1e4;
  if (q.g <= .05) { q.g = 0; q.tom = Math.round(t); q.o = 0; q.duo = 0; k.hendelse({ t: 'tom', p }); k.til(p, { tom: 1 }); }
}

export default {
  id: 'promp', navn: 'Promperaketten', regel: 'Fôr dyret fullt av gass, og slipp den ut jevnt. Den lengste prompen når verdensrommet!',
  fasitTid: 11, spenn: 0, antall: 1, minSpillere: 1, hz: 10, mobilHver: 2,
  tid: k => ((alleHar(k) ? 0 : ADOPSJON) + FOR + KLAR + PROMP + SLUTT) / 1000 + .6,
  start(k) { const L = { f: 'adopt', t0: 0, ad: nyAdopsjon(ADOPSJON), dyr: dyrene(k), m: {}, p: {}, gull: [0, 1] }; if (alleHar(k)) tilFor(k, L, 0); return L; },
  apent: L => ({ f: L.f, dyr: L.dyr, ...(L.f === 'klar' || L.f === 'promp' || L.f === 'slutt' ? { pf: Object.fromEntries(Object.keys(L.p).map(p => [p, farge(L, p)])) } : {}) }),
  inn(k, L, pid, v, t) {
    if (L.f === 'adopt') { if (adopsjonInn(k, L.ad, pid, v, t)) { L.dyr = dyrene(k); k.apentEndret(); } return; }
    if (!v || typeof v !== 'object' || Array.isArray(v)) return; const ft = t - L.t0;
    if (L.f === 'for' && Number.isInteger(v.m) && MAT[v.m] && Number.isInteger(v.nr) && v.nr > 0 && v.nr < 1e6) {
      const m = mage(L, pid); if (v.nr <= m.nr) return; m.nr = v.nr; m.liv = Math.min(4, m.liv + (t - m.sist) / 250); m.sist = Math.round(t); if (m.liv < 1) return; m.liv = Math.round((m.liv - 1) * 100) / 100; // høyst fire biter i sekundet
      const gi = GULLNAAR.findIndex((g, i) => ft > g - 200 && ft < g + GULLTID + 500 && L.gull[i] === v.m && !(m.gt >> i & 1)), gull = gi >= 0; if (gull) { m.gt |= 1 << gi; k.hendelse({ t: 'gull', p: pid }); }
      const [g, v2, over] = bit(m.g, m.v, v.m, gull); m.v = v2; m.n++; m.i = v.m; m.spist[v.m]++;
      if (over && k.rnd() < fare(m.over)) { m.g = Math.round(m.g * .5); m.over = 0; m.smell++; stell(k, pid, -12); if (L.dyr[pid]) L.dyr[pid][2] = kjeledyr(k, pid)?.fin ?? 0; k.hendelse({ t: 'smell', p: pid }); k.til(pid, { smell: 1 }); } else { m.g = g; if (over) m.over++; }
      m.topp = Math.max(m.topp, m.g);
    } else if ((L.f === 'klar' || L.f === 'promp') && L.p[pid]) {
      const q = L.p[pid]; if (Number.isFinite(v.o) && !q.tom) { q.o = Math.round(klem(v.o) * 1000) / 1000; q.rort = 1; }
      if (L.f === 'promp' && typeof v.p === 'string' && v.p !== pid && q.sk > 0 && k.pids.includes(v.p) && Object.hasOwn(L.p, v.p)) {
        const o = L.p[v.p]; if (!kanTreffes(L, o, t)) return k.til(pid, { bom: v.p }); q.sk--; q.hit++; o.tr++; o.im = Math.round(t + IMMUN); o.st = 0; o.s = Math.round(o.s * (1 - TAP) * 1e4) / 1e4;
        k.hendelse({ t: 'stink', p: pid, til: v.p }); k.til(v.p, { stink: pid }); k.til(pid, { traff: v.p });
      }
    }
  },
  tikk(k, L, t, dt) {
    const s = t - L.t0, her = k.pids.filter(k.paa);
    if (L.f === 'adopt') { if (adopsjonFerdig(k, L.ad, t)) tilFor(k, L, t); }
    else if (L.f === 'for') { if (s >= FOR) tilKlar(k, L, t); }
    else if (L.f === 'klar') { if (s >= KLAR) { L.f = 'promp'; L.t0 = t; for (const p of k.pids) flyver(k, L, p).hist = [0, 0, 0, 0, 0].map(() => L.p[p].o); k.hendelse({ t: 'opp' }); k.apentEndret(); } }
    else if (L.f === 'promp') { for (const p of k.pids) { flyver(k, L, p); fly(k, L, p, t, dt); } if (s >= PROMP || (s > 6000 && her.length && her.every(p => L.p[p].tom && t > L.p[p].tom + 1500))) { L.f = 'slutt'; L.t0 = t; k.hendelse({ t: 'slutt' }); k.apentEndret(); } }
    else return s >= SLUTT;
    return false;
  },
  tv(k, L, t) {
    const ut = { f: L.f, ft: Math.round(t - L.t0) };
    if (L.f === 'for') ut.x = Object.fromEntries(k.pids.map(p => { const m = mage(L, p); return [p, [prosent(m.g), m.n, m.i]]; }));
    // høyde i tusendeler, åpning i tjuedeler, gass igjen i prosent, og flagg: 1 jevnt og inni stripa, 2 duett, 4 tom, 8 stinker
    else if (L.f !== 'adopt') ut.x = Object.fromEntries(k.pids.filter(p => L.p[p]).map(p => { const q = L.p[p], o = q.rort ? q.o : q.s > 0 ? .13 : 0; return [p, [Math.round(q.s * 1000), L.f === 'promp' && !q.tom ? Math.round(o * 20) : 0, prosent(q.g), (q.st > 300 ? 1 : 0) + (q.duo ? 2 : 0) + (q.tom ? 4 : 0) + (t < q.im - IMMUN + 1700 ? 8 : 0)]]; }));
    return ut;
  },
  mobil(k, L, pid, t) {
    const ft = Math.round(t - L.t0), ut = { f: L.f, ft, d: L.dyr[pid] || null }; if (L.f === 'adopt') return ut;
    if (L.f === 'for') { const m = mage(L, pid), g = GULLNAAR.findIndex((n, i) => ft >= n && ft < n + GULLTID && !(m.gt >> i & 1)); return { ...ut, g: m.g, v: m.v, nr: m.nr, over: m.over, smell: m.smell, gu: g < 0 ? -1 : L.gull[g] }; }
    const q = L.p[pid]; if (!q) return ut; const r = k.pids.filter(p => L.p[p]).sort((a, b) => L.p[b].s - L.p[a].s);
    return { ...ut, fro: q.fro, o: q.o, g: Math.round(q.g / q.g0 * 1000) / 1000, g0: prosent(q.g0), s: Math.round(q.s * 1e4) / 1e4, j: Math.round(q.j * 100) / 100, st: Math.round(q.st), tom: q.tom ? 1 : 0, sk: q.sk, pl: r.indexOf(pid) + 1, n: r.length, pf: farge(L, pid), ...(L.f === 'promp' ? { riv: rivaler(k, L, pid, t).map(([p, s]) => [p, Math.round(s * 1000), t < L.p[p].im ? 1 : 0]) } : {}) };
  },
  fasit(k, L) {
    if (L.f === 'adopt') tilFor(k, L, 0); for (const p of k.pids) flyver(k, L, p);
    const r = [...k.pids].sort((a, b) => L.p[b].s - L.p[a].s || L.p[b].inne - L.p[a].inne), gi = Object.fromEntries(r.map(p => [p, poeng(L.p[p].s, L.m[p].n > 0 || L.p[p].rort)])), storst = (f, min) => { const p = [...r].sort((a, b) => f(b) - f(a))[0]; return p && f(p) >= min ? p : null; };
    return { gi, dyr: L.dyr, rekke: r.map(p => [p, Math.round(L.p[p].s * 1000)]), pf: Object.fromEntries(r.map(p => [p, farge(L, p)])), jevn: storst(p => L.p[p].inne, 4000), stinker: storst(p => L.p[p].hit, 1), smell: storst(p => L.m[p].smell, 1), mest: storst(p => L.m[p].topp, FULL) };
  },
};
