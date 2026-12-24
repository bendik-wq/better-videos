// Robotene: de flinke kjøper det som passer til temaet og bruker opp pengene. De andre kjøper litt på måfå, handler i loppekassa og krangler med naboen.
import { TING, passer, LOPPEPRIS } from './ting.js';
import { megler } from './regler.js';
export default {
  bot({ pid, m, info, minne: M, t, flink, tilfeldig: ri, pids }) {
    if (!m) return; const andre = pids.filter(p => p !== pid);
    if (m.f === 'riv') { M.r = Math.min(100, (M.r || 0) + (.4 + flink * 1.7) * (.6 + ri(80) / 100)); return ri(2) ? [{ r: Math.round(M.r) }] : []; }
    if (m.f === 'inn' && m.v) {
      M.neste ??= m.ft + 900 + ri(1400); if (m.ft < M.neste) return []; M.neste = m.ft + 700 + ri(2200 - flink * 1100); const tomme = m.v.map((v, g) => v < 0 ? g : -1).filter(g => g >= 0);
      if (!m.s && m.ft > 9000 && andre.length && ri(9) === 0) return [{ k: ri(4), p: andre[ri(andre.length)] }];
      if (m.l.length < 3 && m.kr >= LOPPEPRIS && ri(100) < (tomme.length ? 6 : 45)) return [{ l: 1 }];
      if (m.kg.length && m.kr >= 80 && ri(5) === 0) return [{ ut: 1 }];
      if (!tomme.length) { const g = ri(7), i = ri(4), id = m.vg[g][i]; return id !== m.v[g] && ri(3) === 0 && (passer(id, info.tema) || !passer(m.v[g], info.tema)) ? [{ g, i }] : []; }
      if (ri(100) > 45 + flink * 55) return []; const g = tomme[ri(tomme.length)], maks = m.kr - (tomme.length - 1) * 60, l = m.vg[g].map((id, i) => [id, i, TING[g][id][1]]).filter(q => q[2] <= Math.max(maks, 0)), gode = l.filter(q => passer(q[0], info.tema)), valg = ri(100) < flink * 105 && gode.length ? gode : l;
      return valg.length ? [{ g, i: valg[ri(valg.length)][1] }] : [];
    }
    if (m.f === 'fest') return ri(16) === 0 ? [{ klapp: 1 }] : [];
    if (m.f === 'stem' && !m.st && info.rom) {
      M.naar ??= m.ft + 1200 + ri(6000); if (m.ft < M.naar) return []; // stemmer omtrent på det fineste, med litt eget syn på saken
      const l = andre.filter(p => info.rom[p]).map(p => { const [v, lo, kr] = info.rom[p]; return [megler([...v].map(c => c === '-' ? -1 : +c), [...lo].map(Number), [...kr].map(Number), info.tema).verdi + ri(45) / 100, p]; }).sort((a, b) => b[0] - a[0]); return l.length ? [{ st: l[0][1] }] : [];
    }
  },
  stunder: [4500, 9700, 20000, 44000, 50500, 56000, 71500, 80000],
  sjekk({ S, gi, n, nr, ok }) {
    const F = S.fasit, L = S.lek, igjen = S.lekMed.filter(p => S.spillere[p]); ok(L.f === 'stem', 'kom aldri til avstemningen: ' + L.f); ok(F.rekke.length === igjen.length, 'noen mangler i fasiten'); ok(F.vinner !== F.taper, 'samme vinner og taper');
    ok(Object.values(L.kr).every(x => Number.isInteger(x) && x >= 0 && x <= 1200), 'pengene stemmer ikke: ' + Object.values(L.kr)); ok(Object.values(L.l).every(x => x.length <= 3), 'for mange loppefunn'); ok(Object.values(L.kg).every(x => x.length <= 2), 'for mye skrot fra naboen'); ok(Object.entries(L.st).every(([a, b]) => a !== b), 'noen stemte på seg selv');
    for (const p of igjen) { const brukt = L.v[p].reduce((a, id, g) => a + (id < 0 ? 0 : TING[g][id][1]), 0) + L.l[p].length * LOPPEPRIS; ok(brukt + L.kr[p] <= 1200, `brukte mer enn det fantes: ${brukt} + ${L.kr[p]}`); }
    ok(L.gr.flat().length === new Set(L.gr.flat()).size, 'et rom fikk to fester'); ok(Object.values(gi).every(g => g >= 0), 'minuspoeng'); if (nr === 2) ok(Object.values(gi).every(g => g <= 100), 'de som ikke gjorde noe, fikk for mye'); if (nr < 2 && n > 2) ok(Math.max(...Object.values(gi)) > 800, 'vinneren fikk for lite');
  },
};
