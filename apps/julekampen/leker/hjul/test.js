// Robotene satser litt etter litt, drar i hjulet, dobler av og til, griper som tyver og kaster snøball på den som stjeler.
// PROV=krone|tyv|gran|bjelle|stjerne tvinger fram feltet når du vil se det på bilde. TOM=1: ingen satser.
import { FELT, SYM, TYV, MAKS, BYTTE, ANTALL, innsats, netto } from './hjulet.js';
const { PROV, TOM, STUNDER } = process.env, tving = SYM.findIndex(s => s.id === PROV), lekk = new Set(), LOV = ['t', 'h', 'f', 't0', 'i', 's', 'v', 'drar', 'tar', 'kraft', 'selv', 'fra', 'v0'], MLOV = ['t', 'f', 'i', 'v', 's', 'd', 'kl', 'dr', 'n', 'k', 'sakte'];
const VEKT = [[0, 0, 0, 1, 1], [0, 0, 1, 2, 0], [1, 1, 0, 0, 2], [0, 0, 0, 0, 0], [3, 2, 1, 0, 0], [1, 1, 1, 0, 0], [2, 2, 0, 1, 3]];
export default {
  bot({ pid, i, m, t, minne, flink, tilfeldig, tv, L, info }) {
    if (Object.keys(info).some(x => !['gull', 'drar', 'base'].includes(x))) lekk.add('apent viser for mye');
    if (tv && tv.felt == null && Object.keys(tv).some(x => !LOV.includes(x))) lekk.add('TV-en fikk for mye før hjulet stoppet: ' + Object.keys(tv)); if (m && m.felt == null && Object.keys(m).some(x => !MLOV.includes(x))) lekk.add('mobilen fikk for mye før hjulet stoppet: ' + Object.keys(m));
    if (!m) return []; const ut = [];
    if (tving >= 0 && L.f === 'dra' && FELT[L.maal] !== tving) { const l = FELT.flatMap((x, j) => x === tving ? [j] : []); L.maal = l[tilfeldig(l.length)]; }
    if (m.f === 'sats' && !TOM) {
      const vil = VEKT[(i + (info.gull ? 2 : 0)) % 7].slice(0, i % 5 === 3 ? 3 : 5), naa = Math.min(vil.length, Math.floor((t - 900 - i % 6 * 260) / 1350)); if (naa > (minne.n || 0)) { minne.n = naa; const s = [0, 0, 0, 0]; vil.slice(0, naa).forEach(x => s[x]++); ut.push({ s }); if (naa === vil.length) ut.push({ klar: 1 }); }
    }
    if (m.f === 'dra' && m.dr === pid) { minne.d ??= t; if (t > minne.d + 500 && !minne.ta) { minne.ta = 1; ut.push({ ta: 1 }); } if (t > minne.d + 1500 && !minne.dro) { minne.dro = 1; ut.push({ dra: .35 + flink * .6 }); } }
    if (m.f === 'snurr' && !minne.dob) { minne.dob = 1; minne.naar = (i % 3 === 0) ? t + 500 + i * 170 : 0; } if (minne.naar && t > minne.naar && m.f === 'snurr') { minne.naar = 0; ut.push({ doble: 1 }); }
    if (m.f === 'tyv') ut.push(m.tyv === pid ? (tilfeldig(3) ? {} : { grip: 1 }) : tilfeldig(6) ? {} : { kast: 1 });
    return ut;
  },
  stunder: (STUNDER || '1500,5200,9000,10900,12300,14500,17000,18500,19600,20600,21600,22600,23800').split(',').map(Number),
  sjekk({ rom, S, gi, n, nr, ok }) {
    ok(!lekk.size, [...lekk].join('; ')); const L = S.lek, F = S.fasit; ok(F.felt != null, 'hjulet stoppet aldri'); if (F.felt == null) return; const i = FELT[F.felt], med = Object.keys(gi);
    ok(((Math.floor(F.hvile + .25) % 24) + 24) % 24 === F.felt || ((Math.floor(F.hvile) % 24) + 24) % 24 === F.felt, `hvileposisjonen ${F.hvile} er ikke på felt ${F.felt}`);
    if (nr === 2) ok(!Object.keys(L.sats).length, 'noen satset uten å røre mobilen');
    for (const p of med) {
      const s = L.sats[p], v = L.verdi[p], d = L.doblet[p]; ok(gi[p] <= MAKS, 'over taket'); if (s) { ok(s.reduce((a, b) => a + b, 0) <= ANTALL && s.every(x => x >= 0), 'for mange sjetonger'); }
      if (i !== TYV) { const vent = s ? netto(s, v, d, L.gull, i) : 0; ok(gi[p] === Math.max(vent, -(S.spillere[p].poeng - gi[p])), `feil gevinst: ${gi[p]} mot ${vent}`); }
      else if (p !== F.tyv) ok(gi[p] <= 0 && (!s || gi[p] >= -innsats(s, v, d)), 'offeret fikk feil');
    }
    if (i === TYV) { const sum = F.flytt.reduce((a, x) => a + x[2], 0); ok(F.sekk <= BYTTE + n * 5 && (sum ? F.sekk === sum : F.sekk === 200), `sekken er ${F.sekk}, men ofrene mistet ${sum}`); if (med.includes(F.tyv)) ok(gi[F.tyv] === F.sekk, 'tyven fikk feil sum'); const rang = med.map(p => S.spillere[p].poeng - gi[p]).sort((a, b) => a - b); if (nr < 4 && F.tyv in gi) ok(S.spillere[F.tyv].poeng - gi[F.tyv] <= rang[Math.max(0, Math.floor(n / 2) - 1)], 'tyven kom fra øverste halvdel'); }
    void rom;
  },
};
