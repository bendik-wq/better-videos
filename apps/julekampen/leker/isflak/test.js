import { naermest } from './server.js';
const AVST = 1.75;
export default {
  // Roboten går mot nærmeste hele flak med plass rundt seg. De uflinke går bare tilfeldig.
  bot({ pid, m, info, minne, t, flink, tilfeldig, tv }) {
    if (!m || !tv) return; if (m.ut) return m.hakk <= 0 && tilfeldig(20) === 0 ? [{ hakk: 1 }] : [];
    if (t < (minne.neste || 0)) return; minne.neste = t + 150 + (1 - flink) * 500; const q = tv.sp[pid]; if (!q) return;
    if (tilfeldig(100) / 100 > flink) { const a = tilfeldig(628) / 100; return [{ x: Math.cos(a) * .6, y: Math.sin(a) * .6 }]; }
    let b = null, best = 1e9; info.flak.forEach(([x, z], i) => { if (tv.is[i] !== '0') return; const d = Math.hypot(x - q[0], z - q[1]), nabo = info.flak.filter(([a, c], j) => tv.is[j] === '0' && Math.hypot(a - x, c - z) < AVST * 1.2).length, p = Math.abs(d - 1.9) + Math.hypot(x, z) * .12 - nabo * .5; if (p < best) { best = p; b = [x, z]; } });
    if (!b) return; const dx = b[0] - q[0], dz = b[1] - q[1], d = Math.hypot(dx, dz) || 1; return [{ x: dx / d * .7, y: dz / d * .7 }];
  },
  stunder: [2600, 9000, 18000],
  sjekk({ S, n, nr, ok }) { if (nr < 3) ok(S.fasit.rekke.length === n, 'alle skal ha en plass'); },
};
