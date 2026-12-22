import { KOL, RAD, navnPaa } from './server.js';
let sist = null;
export default {
  // De flinke finner ham fort. De andre leter lenger og bommer oftere, helst i nærheten.
  bot({ m, info, minne, t, flink, tilfeldig, tv }) {
    if (!m || !tv) return; if (process.env.VIS && sist !== info.fro) { sist = info.fro; console.log('Kullnissen står i', navnPaa(tv.c), 'nr', info.nr); }
    minne.finner ??= 3500 + (1 - flink) * 22000 * (.5 + tilfeldig(100) / 100) + tilfeldig(4000); minne.neste ??= 4000 + tilfeldig(9000);
    if (m.r != null || m.las > 0) return;
    if (t > minne.finner) return [{ r: tv.c }];
    if (t > minne.neste) { minne.neste = t + 5000 + tilfeldig(6000); if (tilfeldig(100) / 100 > flink) return [{ r: tilfeldig(3) ? tilfeldig(KOL * RAD) : Math.max(0, Math.min(KOL * RAD - 1, tv.c + tilfeldig(3) - 1)) }]; }
  },
  stunder: [2600, 9000, 17000],
  sjekk({ rom, S, gi, nr, ok }) {
    const L = S.lek, ap = JSON.stringify(rom.motor.def.apent(L)); ok(!('rute' in JSON.parse(ap)), 'ruta er med i det åpne'); ok(Number.isInteger(S.fasit.rute), 'fasiten mangler ruta');
    ok(ap === JSON.stringify({ fro: L.fro, nr: L.nr }), 'apent skal bare ha frø og nummer');
    for (const [p, m] of Object.entries(rom.mobil)) if (L.sp[p] && !L.sp[p].tid) ok(m.r === null && !('c' in m), 'mobilen fikk vite ruta før tida');
    if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'ingen poeng for ingenting');
  },
};
