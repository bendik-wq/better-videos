import { TAKT } from './dyr.js';
export default {
  // Roboten velger et dyr (de flinke liker god odds), kaster gulroten til sitt eget dyr, snøballen på det som leder, og heier mer eller mindre i takt.
  bot({ pid, i, m, info, minne, t, flink, tilfeldig, tv }) {
    if (!m) return []; const ut = [];
    if (m.d === 0) {
      minne.naar ??= 1500 + tilfeldig(6500); if (t > minne.naar && !minne.valgt) { minne.valgt = 1; let d = tilfeldig(6); for (let k = 0; k < 3; k++) { const e = tilfeldig(6); if (flink > .6 && info.odds[e] < info.odds[d]) d = e; } ut.push({ d }); minne.sats = t + 600 + tilfeldig(1500); }
      if (minne.sats && t > minne.sats) { minne.sats = 0; ut.push({ s: (i + tilfeldig(2)) % 3 }); } return ut;
    }
    if (m.d !== 2 || m.las) return []; minne.g ??= t + 1500 + tilfeldig(15000); minne.b ??= t + 1500 + tilfeldig(15000);
    if (m.g && t > minne.g) ut.push({ g: m.dyr >= 0 ? m.dyr : tilfeldig(6) }); if (m.b && t > minne.b) { const s = [...m.st].map(Number).filter(d => d !== m.dyr); ut.push({ b: s[tilfeldig(100) / 100 < flink ? 0 : tilfeldig(5)] }); }
    if (t >= (minne.slag || 0) && m.dyr >= 0) { ut.push({ hei: 1 }); minne.slag = t + TAKT[tv?.spurt || 0] + (tilfeldig(200) - 100) * (1.4 - flink) * 2; } void pid; return ut;
  },
  stunder: [900, 4200, 8200, 11200, 13600, 17500, 21000, 25500, 29500, 32000, 34200, 36500],
  sjekk({ S, gi, n, nr, ok }) {
    const f = S.fasit; ok(new Set(f.rekke).size === 6, 'alle seks må ha en plass'); ok(f.odds.every(o => o >= 1.5 && o <= 12 && o * 2 % 1 === 0), 'oddsen skal være halve mellom 1,5 og 12');
    if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'den som ikke satser, skal ikke tape'); if (nr < 2) ok(Object.keys(f.valg).length === n, 'alle robotene skal ha satset');
    for (const [p, [d, sum]] of Object.entries(f.valg)) { const pl = f.rekke.indexOf(d); ok(gi[p] === undefined || (pl > 1 ? gi[p] <= 0 && gi[p] >= -sum : pl === 1 ? gi[p] === 0 : gi[p] > 0), 'feil oppgjør'); }
  },
};
