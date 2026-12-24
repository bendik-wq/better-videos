// Prøver Adjektivspillet: robotene skriver ord fra lista, leseren blar, og alle stemmer.
import { MORO } from './ord.js';
export default {
  stunder: [9000, 34500, 44000, 58000, 90000, 112000],
  bot({ pid, m, minne, t, tilfeldig }) {
    if (!m) return [];
    if (m.f === 'skriv') { minne.klar ??= 2500 + tilfeldig(5000); if (t < minne.klar || (m.ord || []).length >= m.per) return []; minne.klar = t + 2500 + tilfeldig(5000); return [{ ord: MORO[tilfeldig(MORO.length)] }]; }
    if (m.f === 'les') {
      if (m.s !== minne.s) { minne.s = m.s; minne.fra = t; } const ut = [];
      if (m.leser === pid && m.kan && t - minne.fra > 7600) ut.push({ neste: m.s });
      else if (m.s >= 0 && t > (minne.reak || 0)) { minne.reak = t + 4000 + tilfeldig(9000); if (!tilfeldig(2)) ut.push({ reak: ['haha', 'æsj', 'åh'][tilfeldig(3)] }); }
      return ut;
    }
    if (m.f === 'stem' && m.valgt === null && m.kort?.length) { minne.stem ??= t + 1500 + tilfeldig(6000); if (t >= minne.stem) return [{ stem: m.kort[tilfeldig(m.kort.length)][0] }]; }
    return [];
  },
  sjekk({ S, gi, n, nr, ok }) {
    const F = S.fasit; ok(F.hele.length === 6, 'historien har seks sider'); ok(F.topp.length >= 1, 'noe vinner'); ok(F.hele.flat().filter(x => typeof x !== 'string').length >= 9, 'minst ni ord i historien');
    ok(!JSON.stringify(F.hele).includes('{'), 'ingen tomme navn'); ok(!JSON.stringify(F.hele).includes('|'), 'ingen åpne luker');
    if (nr < 2 && n >= 5 && n <= 12) ok(Math.max(...Object.values(gi)) >= 500, 'beste får minst 500');
    if (F.tyv) ok(F.tyv[2] >= 10 && F.tyv[2] <= 150, 'tyveriet er lite nok');
  },
};
