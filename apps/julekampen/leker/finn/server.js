// Finn Kullnissen: et tettpakket julemarked på TV-en, og ett sted i mengden står han. Finn ruta og trykk på mobilen.
export const KOL = 8, RAD = 5, navnPaa = i => 'ABCDEFGH'[i % KOL] + (1 + Math.floor(i / KOL));
const LAAS = 3000, TID = 27;
const avstand = (a, b) => Math.max(Math.abs(a % KOL - b % KOL), Math.abs(Math.floor(a / KOL) - Math.floor(b / KOL)));

export default {
  id: 'finn', navn: 'Finn Kullnissen', regel: 'Kullnissen gjemmer seg i mengden. Finn ham på TV-en, og trykk på samme rute på mobilen.',
  tid: TID, fasitTid: 9, spenn: 0, antall: 3, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) {
    // Ruta er hemmelig til fasiten. Bare TV-en får vite den underveis, for den må jo tegne ham.
    const rute = k.tilfeldig(KOL * RAD);
    return { fro: 1 + k.tilfeldig(2e9), nr: Math.min(2, k.q), rute, u: Math.round(k.rnd() * 100) / 100, v: Math.round(k.rnd() * 100) / 100, slutt: 0, sp: Object.fromEntries(k.pids.map(p => [p, { las: 0, feil: [], tid: 0 }])) };
  },
  apent: L => ({ fro: L.fro, nr: L.nr }),
  inn(k, L, pid, v, t) {
    const p = Object.hasOwn(L.sp, pid) && L.sp[pid], r = v && typeof v === 'object' ? v.r : null;
    if (!p || p.tid || t < p.las || !Number.isInteger(r) || r < 0 || r >= KOL * RAD || p.feil.includes(r)) return;
    if (r !== L.rute) { p.feil.push(r); p.las = Math.round(t) + LAAS; k.til(pid, { t: 'feil', r }); return; }
    p.tid = Math.max(1, Math.round(t)); k.svart(pid); k.hendelse({ t: 'funnet', p: pid }); k.til(pid, { t: 'funnet', r });
  },
  tikk(k, L, t) {
    const her = k.pids.filter(p => k.paa(p));
    if (!L.slutt && her.length && her.every(p => L.sp[p]?.tid)) L.slutt = Math.round(t);
    return L.slutt > 0 && t > L.slutt + 1100;
  },
  tv: (k, L) => ({ c: L.rute, u: L.u, v: L.v, f: k.pids.filter(p => L.sp[p]?.tid) }),
  mobil: (k, L, pid, t) => { const p = L.sp[pid]; if (!p) return null; const foran = k.pids.filter(q => L.sp[q]?.tid && L.sp[q].tid < p.tid).length; return { las: Math.max(0, Math.round(p.las - t)), feil: p.feil, r: p.tid ? L.rute : null, plass: p.tid ? foran + 1 : 0, antall: k.pids.filter(q => L.sp[q]?.tid).length, n: k.pids.length }; },
  fasit(k, L) {
    const funn = k.pids.filter(p => L.sp[p]?.tid).sort((a, b) => L.sp[a].tid - L.sp[b].tid), gi = {}, naer = {};
    for (const p of k.pids) {
      const s = L.sp[p]; if (!s) { gi[p] = 0; continue; }
      if (s.tid) { const foran = funn.filter(q => L.sp[q].tid < s.tid).length; gi[p] = Math.max(200, Math.round((270 + 330 * Math.max(0, 1 - s.tid / (TID * 1000)) + ([150, 90, 50, 20][foran] || 0) - 35 * s.feil.length) / 10) * 10); }
      else { const d = Math.min(99, ...s.feil.map(r => avstand(r, L.rute))); gi[p] = d === 1 ? 80 : s.feil.length ? 40 : 0; if (d === 1) naer[p] = 1; }
    }
    return { gi, rute: L.rute, u: L.u, v: L.v, funn: funn.map(p => [p, L.sp[p].tid]), naer };
  },
};
