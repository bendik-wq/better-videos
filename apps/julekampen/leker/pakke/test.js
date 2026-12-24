// Robotene, bildene og kontrollene for prøvebenken.
//   RASK=1  kortere stjeling, så en billedrunde går fort        SCENE=ta|stjel|tyv|ring|apne  bilder bare fra den delen
//   VALG=st|gi  spilleren MEG får stå og velge i begynnelsen av stjelingen
import def, { TID, grense } from './server.js';
import { TING, HINT, TROST, antallPakker, summen, sett, aapning } from './regler.js';
const { RASK, SCENE, TETT, VALG, MEG = 0 } = process.env, bilder = process.argv[2] === 'bilder', nu = {}, lekk = new Set();
if (bilder) { TID.minst = TID.mest = RASK ? 12500 : 27500; TID.tyvFra = TID.tyvTil = RASK ? 4500 : 9000; if (RASK) TID.tyv = 3000; }

const DAARLIG = { tung: 9, myk: 4, lett: 2 }, GOD = { klirrer: 9, lett: 4, tikker: 3, myk: 1, tung: 1 };
// Et øyeblikk i en bestemt fase, i stedet for et fast klokkeslett: benken spør bare om t >= stund.
const stund = (f, ms) => ({ valueOf: () => { const L = nu.L; if (!L || L.f !== f) return Infinity; return nu.t - L.f0 >= (typeof ms === 'function' ? ms(L) : ms) ? 0 : Infinity; } });
const steg = (n, etter) => stund('apne', L => { const q = L.tr[n < 0 ? L.tr.length + n : Math.round(n * (L.tr.length - 1))]; return q.pop + etter; });
const ALLE = { ta: [stund('ta', 900), stund('ta', 2600), stund('ta', 5200)], trekk: [stund('trekk', 700), stund('trekk', 2300)], stjel: [stund('stjel', 2200), stund('stjel', RASK ? 3600 : 6000)], tyv: [stund('stjel', RASK ? 5600 : 11000), stund('stjel', RASK ? 6600 : 13000)], sent: [stund('stjel', RASK ? 11800 : 26500)], ring: [stund('ring', 500), stund('ring', 1700)], apne: [steg(0, 450), steg(.35, 400), steg(.65, 450), steg(-2, -500), steg(-2, 600), steg(-1, -700), steg(-1, 350), steg(-1, 1000), stund('slutt', 1500)] };

let provd = false;
export default {
  bot({ pid, i, m, minne, t, flink, tilfeldig, pids, tv, L }) {
    nu.L = L; nu.t = t; if (tv && !['apne', 'slutt'].includes(tv.f) && (tv.i || tv.a || tv.ring || JSON.stringify(tv).match(/gull|kull|sokk|tung|ring_/))) lekk.add('TV-en får vite for mye før åpningen');
    if (m && !['apne', 'slutt'].includes(m.f) && (m.a || JSON.stringify(m).match(/gull|kull|sokk|gris|sjekk|genser|solv|dobbel|troll/))) lekk.add('mobilen får vite innholdet før åpningen');
    if (bilder && VALG && i === +MEG && L.f === 'stjel' && t - L.f0 > 900 && t - L.f0 < 6000) { L.sp[i].k++; L.sp[i].k--; L.sp[i].v ||= VALG === 'gi' ? { t: 'gi', til: t + 5200 } : { t: 'st', l: L.e.map((e, g) => e !== i ? g : -1).filter(g => g >= 0).slice(0, 18), til: t + 3600 }; return; }
    if (!m) return; if (['ring', 'apne', 'slutt'].includes(m.f)) return tilfeldig(30) ? [] : [{ hopp: 1 }]; if (!['ta', 'stjel'].includes(m.f)) return;
    if (m.v) {
      if (minne.k !== m.k) { minne.k = m.k; minne.naar = t + 800 + 500 + (1 - flink) * tilfeldig(2600); } if (t < minne.naar) return; minne.naar = t + 1200;
      if (m.v.t === 'ta') return [{ v: m.v.l[tilfeldig(m.v.l.length)][0] }];
      if (m.v.t === 'st') { const l = m.v.l.filter(x => x[1] !== i).map(x => [x[0], (GOD[x[2]] || 2.5) * flink + tilfeldig(100) / 60]).sort((a, b) => b[1] - a[1]); return l.length ? [{ v: l[0][0] }] : []; }
      const d = m.mi.map(x => [x[0], DAARLIG[x[1]] || 0]).sort((a, b) => b[1] - a[1])[0]; if (!d || d[1] < 4 || tilfeldig(100) > 40 + flink * 60) return [{ b: 1 }]; const andre = pids.map((_, j) => (L?.med || pids).indexOf(pids[j])).filter(j => j !== i && j >= 0); return [{ g: d[0], m: andre[tilfeldig(andre.length)] }];
    }
    if (t < (minne.neste || 0)) return; const u = m.mi.find(x => !x[1]); if (u && m.f === 'stjel' && tilfeldig(100) < 55 * flink) { minne.neste = t + 1100; return [{ r: u[0] }]; }
    minne.neste = t + 900 + (1 - flink) * tilfeldig(900); return [{ k: 1 }];
  },
  stunder: TETT ? TETT.split(',').map(x => { const [f, ms] = x.split(':'); return f === 'steg' ? steg(...ms.split('+').map(Number)) : stund(f, +ms); }) : SCENE ? SCENE.split(',').flatMap(s => ALLE[s]) : Object.values(ALLE).flat(),
  sjekk({ rom, S, gi, n, nr, ok }) {
    const L = S.lek, F = S.fasit, N = antallPakker(n); ok(!lekk.size, [...lekk].join()); ok(rom.ferdig, `leken ble ikke ferdig før fristen (${L.f})`); ok(L.p.length === N && new Set(L.p.map(p => p.f + '|' + p.c)).size === N, 'to pakker er like, eller antallet er feil');
    ok(L.p.filter(p => p.i === 'gull').length === 1 && L.p.filter(p => p.i === 'kull').length === Math.floor(N / 5), 'galt innhold'); if (nr !== 4) ok(L.e.every(e => e >= 0 && e < n), 'en pakke har ingen eier');
    const r = {}; L.e.forEach((e, g) => { if (S.spillere[L.med[e]]) (r[L.med[e]] ||= []).push(L.p[g].i); }); for (const p in gi) ok(gi[p] === Math.max(-S.spillere[p].poeng + gi[p], summen(r[p] || []) ?? TROST) || S.spillere[p].poeng === 0, `galt poeng til ${p}: ${gi[p]}`);
    const tr = L.tr; ok(tr.every((q, i) => q.t0 < q.pop && q.pop < q.t1 && (!i || tr[i - 1].t1 === q.t0)) && tr.at(-1).t1 <= 18000 && L.p[tr.at(-1).p[0]].i === 'gull', 'åpningen er feil satt opp'); ok(F.gull || nr === 4, 'ingen fikk gullbarren');
    if (nr === 2) ok(L.sp.every(s => !s.st && !s.k), 'noe skjedde uten at noen trillet'); if (nr < 2 && n >= 7) ok(L.sp.some(s => s.st), 'ingen stjal noe');
    if (!provd) { provd = true; const stokk = l => [...l].sort(() => Math.random() - .5); for (let i = 0; i < 3000; i++) { const N = 6 + i % 21, l = sett(N, stokk), e = l.map(() => Math.floor(Math.random() * 12)), t = aapning(l.map(i => ({ i })), e, TID.apne); ok(l.length === N && l.every(x => TING[x] && HINT[TING[x].hint]), 'galt sett'); ok(t.flatMap(q => q.p).length === N && t.at(-1).t1 <= TID.apne + 50 && t.every(q => q.t1 - q.t0 > 700), `åpningen av ${N} pakker går for fort eller for sakte`); } ok(TID.ta + TID.trekk + TID.mest + TID.ring + TID.apne + TID.slutt + 1500 < def.tid * 1000, 'tida holder ikke'); ok(TID.tyvTil + TID.tyv < TID.minst, 'klokka kan ringe midt i tyvetimen'); void grense; }
  },
};
