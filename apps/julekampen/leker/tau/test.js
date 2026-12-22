import { slag, naermest, INN } from './takt.js';
export default {
  // Roboten sikter på slaget, men har en fast forsinkelse som en ekte mobil og bommer mer jo mindre flink den er.
  bot({ i, m, minne, t, flink, tilfeldig }) {
    if (!m || m.w !== null) return []; const s = slag(m.d), lag = 40 + i * 37 % 110;
    if (minne.d !== m.d) { minne.d = m.d; minne.j = 0; minne.mal = null; }
    if (minne.mal == null) { while (minne.j < s.length && m.f + s[minne.j] + lag < t - 60) minne.j++; if (minne.j >= s.length) return []; const r = (tilfeldig(1000) + tilfeldig(1000) + tilfeldig(1000)) / 1500 - 1; minne.mal = m.f + s[minne.j] + lag + r * (15 + (1 - flink) * 330); minne.hopp = tilfeldig(100) > 60 + flink * 40; }
    if (t < minne.mal - 33) return []; minne.mal = null; minne.j++; return minne.hopp ? [] : [{ h: 1 }];
  },
  stunder: [1900, 5200, 8600, 11000, 13500, 16000, 18000, 20000, 24000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    const f = S.fasit, L = Object.values(f.lag); ok(Math.abs(L.filter(x => !x).length - L.filter(x => x).length) <= 1, 'lagene er ujevne'); ok(Math.max(...f.s) <= 2, 'for mange seire');
    if (nr === 2) ok(f.vinner === -1, 'ingen skal vinne når ingen drar'); if (nr < 2) { ok(f.vinner >= 0, 'noen skal vinne'); for (const p in gi) if (f.lag[p] === f.vinner) ok(gi[p] >= 450, 'vinnerne skal få mye'); else ok(gi[p] <= 550, 'taperne får for mye'); }
    ok(naermest(0, slag(0)[INN]) === INN, 'takten er feil');
  },
};
