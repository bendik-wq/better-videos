import { slag } from './felles.js';
// Roboten dytter i sin egen takt. Den stopper opp ved gull, leter etter krysset i reklamen, og blir forvirret av hypnosekatten.
export default {
  bot({ m, info, minne, t, flink, tilfeldig }) {
    const M = minne, fro = info?.fro; if (fro == null) return; M.n ??= m?.n || 0; M.l ||= []; if (m && m.n > M.n) M.n = m.n; if (m && !M.l.length && m.l) M.l = [m.l];
    M.neste ??= 500 + tilfeldig(700); if (t < M.neste) return; const s = slag(fro, M.n), takt = 1000 / (1.1 + 2.5 * flink), u = .7 + tilfeldig(600) / 1000;
    if (s === 'g' && !M.l.includes(M.n) && M.vurdert !== M.n) { M.vurdert = M.n; if (tilfeldig(100) < 45 + 52 * flink) { M.l = [...M.l, M.n].slice(-6); M.neste = t + 180 + (1 - flink) * 260; return [{ n: M.n, l: M.l }]; } }
    M.n++; const inn = slag(fro, M.n); M.neste = t + takt * u + (inn === 'r' ? 750 + (1 - flink) * 1500 * u : inn === 'g' ? 160 + (1 - flink) * 300 : inn === 'k' ? 350 + (1 - flink) * 500 : 0); return [{ n: M.n, l: M.l }];
  },
  stunder: [1500, 5200, 9800, 15500, 21000, 24500, 31000],
  sjekk({ S, rom, gi, n, nr, ok, flink }) {
    const r = S.fasit.rekke, L = S.lek; ok(r.length === Object.keys(S.spillere).length, 'alle skal ha en plass'); ok(r.every((x, i) => !i || r[i - 1][1] >= x[1]), 'rekka er ikke sortert');
    if (nr < 2) { ok(Math.max(...Object.values(gi)) === 1000, 'den beste skal få 1000'); ok(r[0][1] > 900 && r[0][1] < 5895, `rart antall meter: ${r[0][1]}`); ok(Object.values(gi).every(g => g >= 60), 'alle som skroller, skal få litt'); }
    if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'ingen poeng uten å skrolle'); ok(Object.values(L.sp).every(p => p.n <= 6.5 * 33 + 8), 'noen skrollet fortere enn det går an');
    if (process.env.SNAKK && nr === 0) console.log(n, 'meter:', r.slice(0, 9).map(([p, m, g, v]) => `${flink(+p.slice(1))}: ${m} m, ${g} gull, ${v} videoer`).join(' | '));
  },
};
