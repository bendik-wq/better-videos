import { start, sted, tidTil } from './fysikk.js';
// Roboten finner det riktige skuddet og bommer mer jo mindre flink den er. Den lærer litt fra salve til salve.
function losning(m, v) {
  let a = 0, p = .7; for (let i = 0; i < 12; i++) { const s = start(a, p), [x, , z] = sted(s, v, tidTil(s, .8)); p += (z - m.z) / 95; a += (m.x - x) / Math.abs(m.z); } return [a, p];
}
export default {
  bot({ m, minne, t, flink, tilfeldig }) {
    if (!m || m.f === 'fly') return; if (minne.nr !== m.nr) { minne.nr = m.nr; minne.sendt = 0; const u = () => (tilfeldig(2001) + tilfeldig(2001) - 2000) / 2000, f = (1.03 - flink) * (1.25 - m.nr * .2), [a, p] = losning(m.m, m.v * (.4 + flink * .6)); minne.mal = [a + u() * .22 * f, p + u() * .26 * f]; minne.naar = 3 + tilfeldig(40) / 10; }
    if (flink < .2 && m.nr === 1) return; // den minst flinke glemmer seg i andre salve
    const [a, p] = minne.mal, igjen = m.om / 1000; if (igjen > minne.naar + 1.5 || minne.sendt === 2) return;
    if (igjen > minne.naar) return [{ a: a * .6, p: p * .7 }]; minne.sendt = 2; return [{ a, p, s: 1 }];
  },
  stunder: [900, 4600, 9500, 10400, 11700, 13400, 16400, 21500, 26500, 29300, 31500, 40500, 41800, 44600, 46300],
  sjekk({ S, gi, n, nr, ok }) { if (nr !== 4) ok(S.fasit.rekke.length === n, 'alle skal være med i rekka'); if (nr < 2) ok(Math.max(...Object.values(gi)) === 1000, 'den beste skal få 1000'); if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'ingen poeng uten å sikte'); },
};
