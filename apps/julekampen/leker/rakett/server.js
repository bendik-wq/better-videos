// Nissens rakett: sats, sitt på, og hopp av før det smeller. Jo lenger du tør, jo mer får du.
// Serveren trekker faren. Grensa der det smeller ligger bare i L.grense og sendes aldri ut, før det har smelt eller alle har hoppet av.
import { ANDELER } from '../felles/innsats.js';
import { G, STJERNE, FERDIG, LAAST, NED, FLUKT, ganger, tidVed } from './fart.js';
export const SATS = 9000, TRYGG = 1.15, JEVN = 1.5, NAAR = .675, FART = .88; // før ×1,15 smeller det aldri. 67,5 % når ×1,5, og derfra er faren jevn hele veien opp (litt lavere enn 1/m, fordi snøballene legger på)
export const BALL = { antall: 3, fare: .04, tak: .5, varer: 3500, pause: 450 }, POTT = 1500, MAKS = [400, 800, 1200];
const S0 = tidVed(TRYGG) / 1000, S1 = tidVed(JEVN) / 1000, R1 = -Math.log(NAAR) / (S1 - S0), R2 = G * FART, ti = x => Math.round(x / 10) * 10;
// Samlet fare etter s sekunder i lufta. Det smeller når den passerer en grense som er trukket slik at faren er like stor i hvert øyeblikk.
export const fare = s => s <= S0 ? 0 : s <= S1 ? (s - S0) * R1 : (S1 - S0) * R1 + (s - S1) * R2;
const naar = f => { const f1 = (S1 - S0) * R1; return f <= f1 ? S0 + f / R1 : S1 + (f - f1) / R2; }; // og motsatt: hvor mange sekunder ut faren er så stor
const ombord = (k, L) => k.pids.filter(p => L.sp[p]?.s && !L.sp[p].m), ekstra = (L, t) => Math.min(BALL.tak, BALL.fare * Math.min(1, 7.5 / L.rekke.length) * L.kast.filter(x => x <= t && t < x + BALL.varer).length); // i store selskap teller hver ball litt mindre, ellers kom ingen fram
const pott = (k, L) => { const x = L.sp[L.sist]; return x ? Math.min(POTT, x.ut - x.s, 6000 - (x.ut - x.s), ti(ombord(k, L).reduce((s, p) => s + L.sp[p].s, 0) / 2)) : 0; }; // smeller det nå, får sistemann gevinsten doblet. De som går ned, betaler, men aldri mer enn halve innsatsen
const fase = (L, f, t) => { L.f = f; L.fra = t; };

function hopp(k, L, pid, ms) {
  const p = L.sp[pid]; p.m = Math.floor(ganger(ms) * 100) / 100; p.ut = ti(p.s * p.m); p.b = BALL.antall; L.sist = pid;
  k.hendelse({ t: 'av', p: pid, m: p.m, ut: p.ut }); k.til(pid, { av: p.m, ut: p.ut });
}

export default {
  id: 'rakett', navn: 'Nissens rakett', regel: 'Sats poeng og bli med opp. Hopp av før det smeller. Jo høyere du tør, jo mer får du!',
  tid: 33, fasitTid: 7, spenn: 0, antall: 3, minSpillere: 2, hz: 10, mobilHver: 2, risiko: true,
  // sp: v = de tre beløpene, i = valgt sjetong, s = innsatsen, m = gangeren da spilleren hoppet av, ut = det hen fikk, b = snøballer igjen, n = når neste kan kastes, bo = ms uten kontakt
  start: k => ({ f: 'sats', fra: 0, slutt: SATS, rekke: k.stokk(k.pids), sist: null, kast: [], fare: 0, grense: -Math.log(1 - k.rnd()), til: 0, pott: 0, sp: Object.fromEntries(k.pids.map(p => [p, { v: ANDELER.map((a, i) => k.tak(p, a, { minst: 100 * (i + 1), maks: MAKS[i] })), i: -1, s: 0, m: 0, ut: 0, b: 0, n: 0, bo: 0 }])) }),
  apent: L => ({ rekke: L.rekke }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object') return;
    if (L.f === 'sats' && Number.isInteger(v.sats) && v.sats >= 0 && v.sats < 3) { if (p.i !== v.sats) { p.i = v.sats; k.hendelse({ t: 'sats', p: pid, i: p.i }); k.svart(pid); } return; }
    if (L.f !== 'fly' || !p.s) return; const ms = t - L.fra;
    if (v.hopp && !p.m && ms >= LAAST && ms < FERDIG) return hopp(k, L, pid, ms);
    if (v.kast && p.m && p.b > 0 && t >= p.n && ombord(k, L).length) { p.b--; p.n = t + BALL.pause; L.kast.push(t + FLUKT); k.hendelse({ t: 'ball', p: pid }); }
  },
  tikk(k, L, t, dt) {
    const u = t - L.fra;
    if (L.f === 'sats') {
      if (k.alleSvart()) L.slutt = Math.min(L.slutt, Math.max(3000, t + 1400)); // alle er klare: ingen grunn til å vente
      // Den som ikke har valgt, satser det minste. Den som er borte fra mobilen, blir stående igjen på bakken og taper ingenting.
      if (t >= L.slutt) { for (const p of k.pids) { const x = L.sp[p]; if (x && (x.i >= 0 || k.paa(p))) { x.i = Math.max(0, x.i); x.s = x.v[x.i]; } } fase(L, 'ned', L.slutt); }
    } else if (L.f === 'ned') { if (u >= NED) { fase(L, 'fly', L.fra + NED); k.hendelse({ t: 'opp' }); } }
    else if (L.f === 'fly') {
      const naa = Math.min(u, FERDIG) / 1000, for_ = Math.max(0, Math.min(u - dt, FERDIG)) / 1000; L.kast = L.kast.filter(x => t < x + BALL.varer);
      for (const p of ombord(k, L)) { const x = L.sp[p]; x.bo = k.paa(p) ? 0 : x.bo + dt; if (x.bo > 2000 && u < FERDIG) hopp(k, L, p, u); } // mistet mobilen kontakten, hopper figuren av selv
      const med = ombord(k, L);
      if (!med.length) { // alle er av: raketten flyr videre alene, så alle får se hvor det ville smelt
        const s = naar(fare(naa) + Math.max(0, L.grense - L.fare)); L.til = s * 1000 >= FERDIG ? STJERNE : Math.floor(ganger(s * 1000) * 100) / 100; L.ved = Math.floor(ganger(u) * 100) / 100; fase(L, 'tom', t); k.hendelse({ t: 'tom' }); return false;
      }
      L.fare += (fare(naa) - fare(for_)) * (1 + ekstra(L, t));
      if (L.fare >= L.grense) { L.pott = pott(k, L); L.til = Math.floor(ganger(u) * 100) / 100; L.ned = med; fase(L, 'smell', t); k.hendelse({ t: 'smell', m: L.til, n: med.length }); }
      else if (u >= FERDIG) { for (const p of med) { const x = L.sp[p]; x.m = STJERNE; x.ut = x.s * STJERNE; } L.til = STJERNE; L.fram = med; fase(L, 'mal', t); k.hendelse({ t: 'mal', n: med.length }); }
    } else return u >= (L.f === 'tom' ? 3600 : L.f === 'mal' ? 4200 : 4000);
    return false;
  },
  // r: pid → [innsats (eller minus valgt sjetong + 1 før avgang), gangeren da hen hoppet av, det hen fikk]
  tv: (k, L, t) => ({ f: L.f, u: Math.round(t - L.fra), om: L.f === 'sats' ? Math.max(0, Math.round(L.slutt - t)) : 0, r: Object.fromEntries(Object.entries(L.sp).filter(([p]) => k.pids.includes(p)).map(([p, x]) => [p, [x.s || -x.i - 1, x.m, x.ut]])), sist: L.sist, pott: L.f === 'fly' ? pott(k, L) : L.pott, x: Math.round(ekstra(L, t) * 100), til: L.f === 'fly' ? 0 : L.til, ved: L.f === 'tom' ? L.ved : 0 }),
  mobil: (k, L, pid, t) => { const p = L.sp[pid]; return p ? { f: L.f, u: Math.round(t - L.fra), om: L.f === 'sats' ? Math.max(0, Math.round(L.slutt - t)) : 0, v: p.v, i: p.i, s: p.s, m: p.m, ut: p.ut, b: p.b, sist: L.sist === pid ? 1 : 0, pott: L.sist === pid ? L.f === 'fly' ? pott(k, L) : L.pott : 0, med: ombord(k, L).length, til: L.f === 'fly' ? 0 : L.til } : null; },
  fasit(k, L) {
    const gi = {}, r = {}, flytt = []; if (L.f === 'fly') { L.f = 'smell'; L.ned = ombord(k, L); L.pott = pott(k, L); } // fristen kom før raketten: skal ikke skje, men ingen skal sitte igjen i lufta
    for (const p of k.pids) { const x = L.sp[p]; if (!x) continue; gi[p] = x.s ? (x.m ? x.ut - x.s : -x.s) : 0; r[p] = [x.s, x.m, x.ut]; }
    const ned = (L.ned || []).filter(p => k.pids.includes(p)), sist = L.pott && k.pids.includes(L.sist) ? L.sist : null, sum = ned.reduce((s, p) => s + L.sp[p].s, 0);
    if (sist && sum) { gi[sist] += L.pott; let igjen = L.pott; ned.forEach((p, i) => { const n = i === ned.length - 1 ? igjen : Math.min(igjen, ti(L.pott * L.sp[p].s / sum)); igjen -= n; if (n > 0) flytt.push([p, sist, n]); }); }
    return { gi, utfall: ['smell', 'mal', 'tom'].includes(L.f) ? L.f : 'tom', m: L.til || 1, r, sist, pott: sist ? L.pott : 0, ned, fram: L.fram || [], flytt };
  },
};
