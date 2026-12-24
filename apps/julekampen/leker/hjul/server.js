// Lykkehjulet. Først satser alle på en filtduk med fire felt, så drar én spiller i hjulet, og mens det går fort rundt kan man doble.
// Feltet trekkes i hemmelighet (L.maal) før noen drar, så hvor hardt man drar har ingenting å si for utfallet. Det sier vi ikke høyt.
// Faser: sats → dra → snurr → ut (eller tyv) → fasit
import { FELT, N, TYV, BYTTE, ANTALL, innsats, netto, plass, kanDoble, finnFart, tomgang } from './hjulet.js';
export const T = { sats: 13000, dra: 3300, doble: 4000, stopp: 400, ut: 3000, tyv: 7200 };
const rund = x => Math.round(x / 10) * 10, inne = (k, L) => k.pids.filter(p => L.sats[p]);
const ute = (k, L, p) => innsats(L.sats[p], L.verdi[p], L.doblet[p]);
// Den som ligger sist, drar først. Så den nest siste, så en tilfeldig. Helst en som har mobilen på.
function hvemDrar(k) { const l = k.stokk(k.pids).sort((a, b) => k.spiller(a).poeng - k.spiller(b).poeng), her = l.filter(p => k.paa(p)), r = her.length ? her : l; return k.q > 1 ? r[k.tilfeldig(r.length)] : r[Math.min(k.q, r.length - 1)]; }
// Tyven kommer fra nederste halvdel av tavla.
function hvemStjeler(k) { const l = k.stokk(k.pids).sort((a, b) => k.spiller(a).poeng - k.spiller(b).poeng).slice(0, Math.max(1, Math.floor(k.pids.length / 2))), her = l.filter(p => k.paa(p)), r = her.length ? her : l; return r[k.tilfeldig(r.length)]; }
// Tyven tar alt på bordet, men klarer ikke å bære mer enn 3000. Er det mer der, mister alle like stor del av sitt.
export function bytte(ute, tyv) {
  const l = Object.entries(ute).filter(([p, s]) => p !== tyv && s > 0), sum = l.reduce((a, [, s]) => a + s, 0), d = sum > BYTTE ? BYTTE / sum : 1; return l.map(([p, s]) => [p, Math.min(s, rund(s * d))]).filter(x => x[1]);
}

export default {
  id: 'hjul', navn: 'Lykkehjulet', regel: 'Legg sjetonger på duken. Stopper hjulet på feltet ditt, får du mangedobbelt igjen. Pass deg for tyven!',
  tid: 42, fasitTid: 8, spenn: 0, antall: 3, minSpillere: 2, hz: 10, mobilHver: 1, risiko: true,
  start(k) {
    const gull = k.q === k.antall - 1, snitt = k.pids.reduce((a, p) => a + k.spiller(p).poeng, 0) / Math.max(1, k.pids.length), lik = rund(Math.min(160, Math.max(100, snitt * .025)));
    return { f: 'sats', t0: 0, til: T.sats, base: k.tilfeldig(N), gull, verdi: Object.fromEntries(k.pids.map(p => [p, gull ? lik : k.tak(p, .05, { minst: 60, maks: 250 })])), sats: {}, klar: {}, doblet: {}, kast: {}, drar: hvemDrar(k) };
  },
  apent: L => ({ gull: L.gull, drar: L.drar, base: L.base }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object') return;
    if (L.f === 'sats') {
      if (Array.isArray(v.s) && v.s.length === 4 && v.s.every(x => Number.isInteger(x) && x >= 0 && x <= ANTALL) && v.s.reduce((a, b) => a + b, 0) <= ANTALL) { if (v.s.some(Boolean)) L.sats[pid] = v.s.map((x, i) => Math.min(x, plass(i, L.verdi[pid], L.gull))); else { delete L.sats[pid]; delete L.klar[pid]; } }
      if (v.klar === 1 && L.sats[pid]) L.klar[pid] = 1;
    } else if (L.f === 'dra' && pid === L.drar) {
      if (v.ta === 1) L.tar = 1;
      if (Number.isFinite(v.dra) && L.kraft == null) L.kraft = Math.max(.05, Math.min(1, v.dra));
    } else if (L.f === 'snurr') { if (v.doble === 1 && L.sats[pid] && !L.doblet[pid] && t < L.t0 + T.doble + 250 && kanDoble(L.sats[pid], L.verdi[pid], L.gull)) { L.doblet[pid] = 1; k.hendelse({ t: 'doble', p: pid }); } }
    else if (L.f === 'tyv') {
      if (pid === L.tyv && v.grip === 1) L.grep = Math.min(40, L.grep + 1);
      if (pid !== L.tyv && v.kast === 1 && t > (L.kast[pid] || 0)) { L.kast[pid] = Math.round(t + 280); k.hendelse({ t: 'kast', p: pid }); }
    }
  },
  tikk(k, L, t) {
    if (L.f === 'sats') {
      const her = k.pids.filter(p => k.paa(p)); if (L.til > t + 1500 && her.length && her.every(p => L.klar[p] || (L.sats[p] || []).reduce((a, b) => a + b, 0) === ANTALL)) L.til = Math.round(t + 1500);
      if (t >= L.til) { if (!k.pids.includes(L.drar) || !k.paa(L.drar)) L.drar = hvemDrar(k); Object.assign(L, { f: 'dra', t0: Math.round(t), maal: k.tilfeldig(N) }); k.apentEndret(); }
    } else if (L.f === 'dra') {
      if (L.kraft == null && t >= L.t0 + (k.paa(L.drar) ? T.dra : 900)) { L.kraft = .3 + k.rnd() * .3; L.selv = 1; }
      if (L.kraft != null) { const fra = tomgang(L.base, t / 1000), r = finnFart(fra, L.maal, L.kraft, k.rnd); Object.assign(L, { f: 'snurr', t0: Math.round(t), fra, v0: r.v0, klikk: r.klikk, slutt: Math.round(t + r.vendt * 1000 + T.stopp), hvile: r.f }); k.hendelse({ t: 'dra', p: L.drar }); }
    } else if (L.f === 'snurr') {
      if (t >= L.slutt) {
        L.felt = L.maal; L.t0 = Math.round(t); L.f = FELT[L.felt] === TYV ? 'tyv' : 'ut'; k.hendelse({ t: 'stopp' });
        if (L.f === 'tyv') { L.tyv = hvemStjeler(k); L.grep = 0; L.tatt = bytte(Object.fromEntries(inne(k, L).map(p => [p, ute(k, L, p)])), L.tyv); L.sekk = L.tatt.reduce((a, x) => a + x[1], 0) || 200; }
      }
    } else return t >= L.t0 + (L.f === 'tyv' ? T.tyv : T.ut);
  },
  // TV-en får vite farten når hjulet er sluppet, og regner ut hele turen selv. Mobilene får det aldri.
  tv(k, L, t) {
    const ut = { f: L.f, t0: L.t0, i: Math.max(0, Math.round((L.f === 'sats' ? L.til : L.f === 'snurr' ? L.t0 + T.doble : t) - t)), s: Object.fromEntries(inne(k, L).map(p => [p, L.sats[p].join('') + (L.doblet[p] ? 'd' : '')])), v: Object.fromEntries(inne(k, L).map(p => [p, L.verdi[p]])), drar: L.drar };
    if (L.tar) ut.tar = 1; if (L.kraft != null) { ut.kraft = Math.round(L.kraft * 100); if (L.selv) ut.selv = 1; } if (L.fra != null) { ut.fra = L.fra; ut.v0 = L.v0; } if (L.felt != null) { ut.felt = L.felt; ut.hvile = L.hvile; } if (L.tyv) { ut.tyv = L.tyv; ut.sekk = L.sekk; ut.grep = L.grep; }
    return ut;
  },
  mobil(k, L, pid, t) {
    const s = L.sats[pid], ut = { f: L.f, i: Math.max(0, Math.round((L.f === 'sats' ? L.til : L.f === 'dra' ? L.t0 + T.dra : L.f === 'snurr' ? L.t0 + T.doble : t) - t)), v: L.verdi[pid], s: s || [0, 0, 0, 0], d: L.doblet[pid] ? 1 : 0, kl: L.klar[pid] ? 1 : 0, dr: L.drar };
    if (L.f === 'snurr') { const n = L.klikk.filter(x => x <= t - L.t0).length, u = (L.klikk[n] ?? 1e9) - (L.klikk[n - 1] ?? 0); ut.n = FELT[(Math.floor(L.fra) + n) % N]; ut.k = n; ut.sakte = n && u > 150 ? 1 : 0; }
    if (L.felt != null) { ut.felt = FELT[L.felt]; ut.g = this.poeng(k, L)[pid] || 0; } if (L.tyv) { ut.tyv = L.tyv; ut.sekk = L.sekk; }
    return ut;
  },
  poeng(k, L) {
    const gi = Object.fromEntries(k.pids.map(p => [p, 0])), i = L.felt == null ? -1 : FELT[L.felt]; if (i < 0) return gi;
    if (i === TYV) { for (const [p, s] of L.tatt) if (p in gi) gi[p] = -s; if (L.tyv in gi) gi[L.tyv] = L.sekk; } else for (const p of inne(k, L)) gi[p] = netto(L.sats[p], L.verdi[p], L.doblet[p], L.gull, i);
    return gi;
  },
  fasit(k, L) {
    const gi = this.poeng(k, L), i = L.felt == null ? null : L.felt;
    return { gi, felt: i, hvile: L.hvile ?? tomgang(L.base, 0), s: Object.fromEntries(inne(k, L).map(p => [p, L.sats[p].join('') + (L.doblet[p] ? 'd' : '')])), v: Object.fromEntries(inne(k, L).map(p => [p, L.verdi[p]])), ...(L.tyv ? { tyv: L.tyv, sekk: L.sekk, flytt: L.tatt.map(([p, s]) => [p, L.tyv, s]) } : {}) };
  },
};
