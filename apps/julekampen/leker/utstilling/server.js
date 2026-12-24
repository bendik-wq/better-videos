// Dyreutstillingen: vask, børst, mat og kos på mobilen, og så ut på catwalken. Den som tør, tar på dyret Ribbedrakten og lar Skjebnehjulet avgjøre. Mobilen forteller bare hvor mye den har gnidd til sammen. Serveren regner ut resten.
import { dyrene, kjeledyr, nyAdopsjon, adopsjonInn, adopsjonFerdig, delUtResten, stell } from '../felles/dyr/dyr.js';
import { ADOPSJON, STELL, STENGT, PYNTTID, INN, SLUTT, BIT, PYNT, TALL, VASK, BORST, MAT, KOS, KAST, KASTTAK, HJERTE, VINNER, RIBBE, DRAKT, FELT, PLUSS, MAKS, utfall, plan, fint, finAv, dommere, poeng } from './regler.js';
const klem = (x, a, b) => Math.min(b, Math.max(a, x)), KOSTER = [68, 68, 560, 78]; // ms hver prosent (eller matbit) minst tar. Ingen er raskere enn dette, uansett hva mobilen sier
const alleHar = k => k.pids.length > 0 && k.pids.every(p => kjeledyr(k, p)), TREFF = 3; // så mange gjørmeballer et dyr kan få på seg

const spokene = k => Object.fromEntries(k.pids.filter(p => kjeledyr(k, p)?.sp).map(p => [p, 1])); // de som ble middag i en tidligere utstilling, går igjen
const ute = (L, p) => (L.py[p] === RIBBE && L.felt?.[p] != null ? utfall(L.felt[p], L.sp?.[p]) : -1); // hvordan det går med den som har Ribbedrakten på

function tilStell(k, L, t) {
  delUtResten(k); L.f = 'stell'; L.t0 = t; L.dyr = dyrene(k); L.sp = spokene(k);
  for (const p of k.pids) { const f = L.dyr[p][2]; L.x[p] = [klem(24 + f * .24, 0, 46), klem(22 + f * .16, 6, 40), 20, klem(26 + f * .16, 8, 42)].map(Math.round); L.s[p] = [0, 0, 0, 0]; L.q[p] = 0; L.gj[p] = 2; L.truff[p] = 0; }
  k.hendelse({ t: 'stell' }); k.apentEndret();
}
function tilPynt(k, L, t) { L.f = 'pynt'; L.t0 = t; L.valgt = 0; k.hendelse({ t: 'pynt' }); k.apentEndret(); }
const like = (L, p) => { const v = L.py[p]; return v == null ? 0 : Object.values(L.py).filter(x => x === v).length; };
const domAv = (L, p) => { if (ute(L, p) === 1) return [0, 0, 0]; const n = like(L, p); return dommere(fint(L.x[p]), n ? [0, 1, .5, .2][n] || .05 : 0); };
function tilVis(k, L, t) {
  L.f = 'vis'; L.t0 = t; const n = k.pids.length, v = Object.fromEntries(k.pids.map(p => [p, fint(L.x[p]) + (k.rnd() - .5) * .16])), r = [...k.pids].sort((a, b) => v[a] - v[b]); // de fineste går omtrent til slutt
  L.pl = plan(n); L.ko = Array.from({ length: L.pl.g }, (_, i) => r.slice(i * L.pl.b, (i + 1) * L.pl.b)).filter(g => g.length); L.pl.g = L.ko.length;
  for (const p of r) if (L.py[p] === RIBBE) (L.felt ||= {})[p] ??= k.tilfeldig(FELT.length); // den som ikke rakk å snurre, får hjulet snurret for seg
  for (const p of r) { L.dom[p] = domAv(L, p); L.hj[p] = [2, 2]; L.kast[p] = [0, 0]; L.gitt[p] = []; stell(k, p, finAv(fint(L.x[p])) * 100 - L.dyr[p][2]); } // slik ser dyret ut resten av kvelden
  k.hendelse({ t: 'vis' }); k.apentEndret();
}
const gruppe = (L, t) => Math.floor((t - L.t0 - INN) / L.pl.per), kastsum = (L, p) => klem(((L.kast[p]?.[0] || 0) - (L.kast[p]?.[1] || 0)) * KAST, -KASTTAK, KASTTAK), sum = (L, p) => (ute(L, p) === 1 ? 0 : poeng(L.dom[p]) + kastsum(L, p)); // et dyr som er spist, får ingenting for showet

export default {
  id: 'utstilling', navn: 'Dyreutstillingen', regel: 'Vask, børst, mat og kos med dyret ditt. Så skal det på catwalken foran dommerne!',
  fasitTid: 11, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  tid: k => { const { g, per } = plan(k.pids.length); return ((alleHar(k) ? 0 : ADOPSJON) + STELL + PYNTTID + INN + g * per + SLUTT) / 1000 + .5; },
  start(k) {
    const L = { f: 'adopt', t0: 0, ad: nyAdopsjon(ADOPSJON), dyr: dyrene(k), x: {}, s: {}, q: {}, gj: {}, truff: {}, siste: {}, py: {}, valgt: 0, pl: null, ko: [], hj: {}, kast: {}, gitt: {}, dom: {}, klem: {}, felt: {}, sp: spokene(k) };
    if (alleHar(k)) tilStell(k, L, 0); return L;
  },
  apent: L => ({ f: L.f, dyr: L.dyr, sp: Object.keys(L.sp || {}), ...(L.f === 'vis' ? { ko: L.ko, per: L.pl.per, py: L.py, x: Object.fromEntries(Object.entries(L.x).map(([p, x]) => [p, x.map(Math.round)])) } : {}) }),
  inn(k, L, pid, v, t) {
    if (L.f === 'adopt') { if (adopsjonInn(k, L.ad, pid, v, t)) { L.dyr = dyrene(k); k.apentEndret(); } return; }
    if (!v || typeof v !== 'object' || Array.isArray(v) || !L.x[pid]) return;
    if (L.f === 'stell') {
      const x = L.x[pid];
      if (Array.isArray(v.s) && v.s.length === 4 && v.s.every(n => Number.isFinite(n) && n >= 0 && n < 1e6)) {
        L.q[pid] = Math.max(L.q[pid], t - 1400); // tida man har til gode. Den som venter, kan ta igjen litt over ett sekund
        for (const i of [0, 1, 2, 3]) {
          const d = v.s[i] - L.s[pid][i], n = Math.min(d, i === MAT ? Math.floor((t - L.q[pid]) / KOSTER[i]) : (t - L.q[pid]) / KOSTER[i]); L.s[pid][i] = v.s[i]; if (!(n > 0)) continue;
          L.q[pid] += n * KOSTER[i]; L.siste[pid] = [i, Math.round(t)];
          if (i === VASK) x[0] = Math.min(100, x[0] + n); else if (i === BORST) x[1] = Math.min(100, x[1] + n * (x[0] < 45 ? .4 : 1)); else if (i === KOS) x[3] = Math.min(100, x[3] + n); else x[2] = Math.min(160, x[2] + n * BIT);
        }
      }
      if (typeof v.g === 'string' && L.gj[pid] > 0 && v.g !== pid && Object.hasOwn(L.x, v.g) && k.pids.includes(v.g) && t - L.t0 < STELL - STENGT && t >= (L.klem[pid] || 0)) {
        if (L.truff[v.g] >= TREFF) return k.til(pid, { nok: v.g }); L.klem[pid] = t + 500; L.gj[pid]--; L.truff[v.g]++; const o = L.x[v.g]; o[0] = Math.max(0, o[0] - 30); o[1] = Math.max(0, o[1] - 12); o[3] = Math.max(0, o[3] - 6);
        k.hendelse({ t: 'gjorme', p: pid, til: v.g }); k.til(v.g, { gjorme: pid }); k.til(pid, { traff: v.g });
      }
    } else if (L.f === 'pynt') {
      if (L.py[pid] === RIBBE) { if (v.hjul === 1 && L.felt?.[pid] == null) { (L.felt ||= {})[pid] = k.tilfeldig(FELT.length); L.valgt = t; k.hendelse({ t: 'snurr', p: pid }); } return; } // drakta kan ikke tas av igjen
      if (Number.isInteger(v.py) && (PYNT[v.py] || v.py === RIBBE) && L.py[pid] !== v.py) { L.py[pid] = v.py; L.valgt = t; k.hendelse({ t: 'valgt', p: pid, i: v.py }); }
    } else if (L.f === 'vis') {
      const g = gruppe(L, t), u = (t - L.t0 - INN) / L.pl.per - g, naa = L.ko[g] || []; if (t < (L.klem[pid] || 0)) return;
      if (Number.isInteger(v.pos) && v.pos >= 0 && v.pos < 3 && naa.includes(pid) && u < .92) { L.klem[pid] = t + 700; k.hendelse({ t: 'pos', p: pid, i: v.pos }); return; }
      const i = v.k === 'h' ? 0 : v.k === 't' ? 1 : -1; if (i < 0 || typeof v.p !== 'string' || v.p === pid || !naa.includes(v.p) || !L.kast[v.p] || !(L.hj[pid]?.[i] > 0) || u > .95) return;
      L.klem[pid] = t + 250; L.hj[pid][i]--; L.kast[v.p][i]++; if (!i && !L.gitt[pid].includes(v.p)) L.gitt[pid].push(v.p); k.hendelse({ t: 'kast', i, p: pid, til: v.p }); k.til(v.p, { fikk: i, av: pid });
    }
  },
  tikk(k, L, t) {
    const s = t - L.t0, her = k.pids.filter(k.paa);
    if (L.f === 'adopt') { if (adopsjonFerdig(k, L.ad, t)) tilStell(k, L, t); }
    else if (L.f === 'stell') { if (s >= STELL || (s > 15000 && her.length && her.every(p => L.x[p]?.every((v, i) => v >= 99 || (i === MAT && v >= 80))))) tilPynt(k, L, t); }
    else if (L.f === 'pynt') { if (s >= PYNTTID || (s > 3500 && t > L.valgt + 2200 && her.length && her.every(p => L.py[p] != null && (L.py[p] !== RIBBE || L.felt?.[p] != null)))) tilVis(k, L, t); }
    else { const g = gruppe(L, t); if (g !== L.g) { L.g = g; if (g >= 0 && L.ko[g]) k.hendelse({ t: 'inn', g }); } return s > INN + L.pl.g * L.pl.per + SLUTT; }
    return false;
  },
  tv(k, L, t) {
    const ft = Math.round(t - L.t0), ut = { f: L.f, ft };
    if (L.f === 'stell' || L.f === 'pynt') ut.x = Object.fromEntries(k.pids.filter(p => L.x[p]).map(p => { const s = L.siste[p]; return [p, [...L.x[p].map(Math.round), s && t - s[1] < 700 && L.f === 'stell' ? s[0] : -1]]; }));
    if (L.f === 'pynt') ut.py = L.py;
    if (L.f === 'vis') { const g = gruppe(L, t), u = (t - L.t0 - INN) / L.pl.per - g, naa = L.ko[g] || []; Object.assign(ut, { g, u: Math.round(u * 1000) / 1000, k: Object.fromEntries(naa.map(p => [p, L.kast[p]])), dom: Object.fromEntries((u >= TALL ? naa : []).map(p => [p, L.dom[p]])), topp: this.leder(k, L, u >= TALL ? g : g - 1) }); const hj = naa.filter(p => L.felt?.[p] != null); if (hj.length) ut.hj = Object.fromEntries(hj.map(p => [p, L.felt[p]])); } // bare TV-en får vite hvor hjulet stopper, og først når dyret er på vei ut
    return ut;
  },
  leder(k, L, til) { let b = null; for (const p of L.ko.slice(0, Math.max(0, til + 1)).flat()) { const n = sum(L, p); if (k.pids.includes(p) && n > 0 && (!b || n > b[1])) b = [p, n]; } return b; },
  mobil(k, L, pid, t) {
    const ft = Math.round(t - L.t0), m = { f: L.f, ft, d: L.dyr[pid] || null, ...(L.sp?.[pid] ? { sp: 1 } : {}) }; if (L.f === 'adopt' || !L.x[pid]) return m;
    if (L.f === 'stell') return { ...m, x: L.x[pid].map(n => Math.round(n * 10) / 10), s: L.s[pid], gj: L.gj[pid], stengt: ft > STELL - STENGT ? 1 : 0 };
    if (L.f === 'pynt') return { ...m, x: L.x[pid].map(Math.round), v: L.py[pid] ?? -1, ...(L.felt?.[pid] != null ? { snurr: 1 } : {}), n: PYNT.map((_, i) => Object.entries(L.py).filter(([p, v]) => v === i && p !== pid).length) };
    const g = gruppe(L, t), u = (t - L.t0 - INN) / L.pl.per - g, min = L.ko.findIndex(q => q.includes(pid)); return { ...m, g, u: Math.round(u * 100) / 100, paa: L.ko[g] || [], min, har: L.hj[pid], py: L.py[pid] ?? -1, ...(min < g || (min === g && u >= TALL) ? { dom: L.dom[pid], kast: L.kast[pid], ...(ute(L, pid) >= 0 ? { ut: ute(L, pid) } : {}) } : {}) };
  },
  fasit(k, L) {
    const gi = {}; if (L.f === 'adopt') tilStell(k, L, 0); if (L.f !== 'vis') tilVis(k, L, 0);
    const r = k.pids.filter(p => L.dom[p]).map(p => ({ p, ut: ute(L, p), c: fint(L.x[p]), n: sum(L, p) })).sort((a, b) => (a.ut === 1) - (b.ut === 1) || b.n - a.n || b.c - a.c), v = r[0]?.ut === 1 ? undefined : r[0]?.p; // ble alle spist, er det ingen vinner
    for (const q of r) gi[q.p] = Math.min(MAKS, Math.max(0, q.n) + (q.p === v ? VINNER : 0) + (q.p !== v && L.gitt[q.p]?.includes(v) ? HJERTE : 0) + (q.ut >= 0 ? PLUSS[q.ut] - DRAKT : 0));
    for (const q of r) if (q.ut === 1) { const d = kjeledyr(k, q.p); if (d) d.sp = 1; } // dyret spøker resten av kvelden
    return { gi, rekke: r.map(q => [q.p, q.n, Math.round(q.c * 100), L.dom[q.p], L.kast[q.p], L.py[q.p] ?? -1, q.ut]), dyr: L.dyr, sp: Object.keys(L.sp || {}), x: Object.fromEntries(r.map(q => [q.p, L.x[q.p].map(Math.round)])), gjettet: r.filter(q => q.p !== v && L.gitt[q.p]?.includes(v)).map(q => q.p) };
  },
};
