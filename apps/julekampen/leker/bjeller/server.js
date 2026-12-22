// Bjelleklang: fire bjeller og «Jingle Bells». Trykk på riktig bjelle når kula treffer streken.
import { lagNoter, finn, dom, gang, SLUTT, BRA } from './felles.js';
const ARR = 250, MAKSAV = 120, STRAFF = .55, FESTTID = 6500, FESTBONUS = 20; // så gamle trykk godtas, største egne forsinkelse, straff for å trykke i lufta
const noter = {}, hent = L => noter[L.speil] ||= lagNoter(L.speil), N = hent({ speil: 0 }).length;
const VEKT = { 2: .65, 3: 1 }, MAKS = Array.from({ length: N }, (_, i) => gang(i + 1)).reduce((a, b) => a + b, 0), SKALA = 1000 / (MAKS * .86);
const sett = (d, i, v) => d.slice(0, i) + v + d.slice(i + 1), poeng = p => Math.round(Math.min(1000, p.p * SKALA));
// Alt som lå før dette tidspunktet og ikke ble truffet, er bom.
function forbi(ns, p, tid) { while (p.pek < ns.length && ns[p.pek][0] + BRA < tid) { if (p.d[p.pek] === '0') { p.d = sett(p.d, p.pek, '1'); p.k = 0; } p.pek++; } }

export default {
  id: 'bjeller', navn: 'Bjelleklang', regel: 'Trykk på riktig bjelle akkurat når kula når streken. Tålmodighet lønner seg: Trykk i lufta gir minus!',
  tid: Math.ceil(SLUTT / 1000) + 7, fasitTid: 10, spenn: 0, antall: 1, minSpillere: 2, hz: 15, mobilHver: 3,
  start: k => ({ speil: k.tilfeldig(2), kor: 0, fest: 0, fester: 0, neste: 0, tr: [], sp: Object.fromEntries(k.pids.map(p => [p, { d: '0'.repeat(N), pek: 0, k: 0, b: 0, p: 0, av: 0, dv: [], bom: 0, fb: 0, sist: -99999 }])) }),
  apent: L => ({ speil: L.speil }),
  inn(k, L, pid, v, t) {
    const p = Object.hasOwn(L.sp, pid) ? L.sp[pid] : null; if (!p || !v || typeof v !== 'object' || ![0, 1, 2, 3].includes(v.b)) return;
    const ns = hent(L), pst = typeof v.t === 'number' && Number.isFinite(v.t) ? v.t : t, tid = Math.min(t, Math.max(t - ARR, pst)); // mobilens egen tid, men bare hvis den er nær vår
    if (t < ns[0][0] - 700 || tid > ns[N - 1][0] + 400) return; // lov å prøve seg før låta er i gang
    const egen = tid - p.av, r = finn(ns, p.d, v.b, egen); p.sist = Math.round(t); forbi(ns, p, egen);
    if (r) { p.dv.push(Math.round(tid - ns[r[0]][0])); if (p.dv.length > 9) p.dv.shift(); if (p.dv.length > 2) { const m = [...p.dv].sort((a, b) => a - b)[p.dv.length >> 1]; p.av = Math.max(-MAKSAV, Math.min(MAKSAV, Math.round(p.av + (m - p.av) * .5))); } }
    const j = r && p.d[r[0]] === '0' ? dom(r[1]) : 0;
    if (!j) { p.k = 0; if (!r) { p.bom++; p.p -= STRAFF; } return; }
    p.d = sett(p.d, r[0], j); p.k++; p.b = Math.max(p.b, p.k); p.p += VEKT[j] * gang(p.k);
    const h = L.tr.find(x => x[0] === r[0]); if (h) { h[1]++; if (j === 3) h[2]++; } else L.tr.push([r[0], 1, j === 3 ? 1 : 0]);
  },
  tikk(k, L, t) {
    const ns = hent(L); for (const pid of k.pids) if (L.sp[pid]) forbi(ns, L.sp[pid], t - ARR - MAKSAV);
    if (L.fest && t > L.fest) { L.fest = 0; L.kor = .1; }
    // Koret: hver note som er ferdig dømt, fyller måleren når mange traff den.
    while (L.neste < ns.length && ns[L.neste][0] < t - 330) {
      const i = L.neste++, med = k.pids.filter(p => L.sp[p] && t - L.sp[p].sist < 9000); if (med.length < 2 || L.fest) continue; const andel = med.filter(p => L.sp[p].d[i] > '1').length / med.length;
      L.kor = Math.max(0, Math.min(1, L.kor + (andel - .38) * .135)); if (andel >= .99 && med.length > 2) k.hendelse({ t: 'alle', i });
      if (L.kor >= 1) { L.fest = Math.round(t + FESTTID); L.fester++; for (const p of med) L.sp[p].fb++; k.hendelse({ t: 'fest' }); }
    }
    return t > SLUTT;
  },
  tv(k, L) { const tr = L.tr; L.tr = []; return { kor: Math.round(L.kor * 100), fest: L.fest ? 1 : 0, tr, p: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(p => [p, [L.sp[p].k, Math.max(0, poeng(L.sp[p]))]])) }; },
  mobil(k, L, pid) { const p = L.sp[pid]; return p && { d: p.d, k: p.k, p: Math.max(0, poeng(p)), av: p.av, kor: Math.round(L.kor * 100), fest: L.fest ? 1 : 0 }; },
  fasit(k, L) {
    const gi = {}, rekke = [];
    for (const pid of k.pids) { const p = L.sp[pid]; if (!p) continue; const n = [...p.d].filter(c => c > '1').length, g = Math.max(-100, poeng(p)); gi[pid] = Math.round((g + (n ? p.fb * FESTBONUS : 0)) / 5) * 5; rekke.push([pid, n, [...p.d].filter(c => c === '3').length, p.b, p.bom]); }
    rekke.sort((a, b) => gi[b[0]] - gi[a[0]]); return { gi, rekke, antall: N, fester: L.fester };
  },
};
