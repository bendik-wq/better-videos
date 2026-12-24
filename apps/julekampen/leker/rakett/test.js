import { ganger, tidVed } from './fart.js';
import { fare } from './server.js';
// Hver robot har sin egen nervestyrke: noen hopper tidlig, noen sitter på til det smeller. Når benken tar bilder, styrer vi hvor det smeller, så alle tre sluttene blir med (Q=0 smell, Q=1 Julestjernen, Q=2 tom rakett).
const BILDER = typeof process !== 'undefined' && process.argv[2] === 'bilder', MAL = BILDER ? [2.3, 3.4, 9, 1.42, 2.9, 9, 4.3] : [1.6, 2.4, 3.6, 1.3, 9, 5, 2];
export default {
  bot({ pid, i, m, minne, t, tilfeldig, L }) {
    if (!m) return;
    if (BILDER && !L.styrt) { const q = +(process.env.Q || 0); L.styrt = 1; L.grense = fare(tidVed([4.75, 7, 4.05][q]) / 1000) * (q === 1 ? 9 : 1.06); }
    if (m.f === 'sats') { minne.vent ??= 500 + tilfeldig(6500); if (m.i < 0 && t > minne.vent) return [{ sats: (i * 2 + 1 + tilfeldig(2)) % 3 }]; return; }
    if (m.f !== 'fly') return; const naa = ganger(m.u);
    minne.mal ??= Math.max(1.12, (MAL[i % 7] + (i > 6 ? tilfeldig(200) / 100 - .6 : 0)) * (BILDER ? process.env.Q === '2' ? .8 : 1 : .85 + tilfeldig(30) / 100)); if (BILDER && process.env.Q === '2' && minne.mal > 3.5) minne.mal = 3.3 + i * .03;
    if (!m.m) { if (m.u > 600 && naa >= minne.mal) return [{ hopp: 1 }]; return; }
    if (m.b && t > (minne.kast ??= t + 700 + tilfeldig(900))) { minne.kast = t + 500 + tilfeldig(1800); return [{ kast: 1 }]; }
  },
  stunder: (BILDER && process.env.STUNDER?.split(',').map(Number)) || [900, 4600, 7000, 8300, 9300, 10900, 11950, 13700, 15600, 17300, 19200, 21200, 23200, 24900, 26000, 27200],
  sjekk({ rom, S, gi, n, nr, ok }) {
    const f = S.fasit; ok(['smell', 'mal', 'tom'].includes(f.utfall), 'ukjent utfall'); ok(!/grense|fare/.test(JSON.stringify(rom.sisteTv) + JSON.stringify(rom.mobil)), 'grensa er hemmelig');
    ok(f.flytt.reduce((s, x) => s + x[2], 0) === f.pott, 'potten skal gå opp'); ok(!f.sist || !f.ned.includes(f.sist), 'sistemann kan ikke ha gått ned');
    for (const [p, [s, m, ut]] of Object.entries(f.r)) { ok(s >= 0 && s <= 1200, `rar innsats ${s}`); ok(!m || Math.abs(ut - s * m) <= 5.01, `${s} × ${m} er ikke ${ut}`); ok(!m || (m >= 1.05 && m <= 6), `rar ganger ${m}`); ok(p in gi, 'mangler poeng'); }
    if (nr === 2) ok(f.utfall !== 'tom', 'når ingen hopper, må raketten smelle eller komme fram'); if (n > 3 && nr < 3) ok(Object.values(f.r).every(([s]) => s >= 100), 'alle skal ha satset');
  },
};
