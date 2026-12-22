import { VERDI } from './server.js';
export default {
  // Roboten går etter det som gir mest per meter, styrer unna kull og går hjem når bunken er stor nok. De uflinke surrer mer og ser senere hva som skjer.
  bot({ pid, m, info, minne, t, flink, tilfeldig, tv }) {
    const q = tv?.sp?.[pid]; if (!m || !q || t < (minne.neste || 0)) return; minne.neste = t + 110 + (1 - flink) * 520;
    const x = q[0] / 20, z = q[1] / 20, h = info.hj[info.hjem[pid]], n = q[2].length, gaa = (a, b, f = 1) => { const d = Math.hypot(a - x, b - z) || 1, s = f * Math.min(1, d * 1.5) * (.62 + flink * .38); return [{ x: Math.round((a - x) / d * s * 100) / 100, y: Math.round((b - z) / d * s * 100) / 100 }]; };
    if (tilfeldig(100) / 100 > flink + .35) { const a = tilfeldig(628) / 100; return [{ x: Math.cos(a) * .7, y: Math.sin(a) * .7 }]; }
    const hjem = Math.hypot(h[0] - x, h[1] - z), rest = (46e3 - t) / 1000; if (n && (n >= 3 + Math.round(flink * 3) || rest < hjem / 3 + 1.5)) return gaa(...h);
    let b = null, best = 0; for (const [, k, X, Z, l] of tv.ti) { if (k === 4 || l > 12 + flink * 16) continue; const a = X / 20, c = Z / 20, d = Math.hypot(a - x, c - z), naer = Object.entries(tv.sp).some(([p, o]) => p !== pid && Math.hypot(o[0] / 20 - a, o[1] / 20 - c) < d * .6), s = VERDI[k] / (1.2 + d + Math.max(0, l / 10 - d / 5) * 2) * (naer ? .45 : 1); if (s > best) { best = s; b = [a, c]; } }
    if (!b) return n ? gaa(...h) : gaa(0, 0, Math.hypot(x, z) > 3 ? .8 : 0); let [bx, bz] = b;
    if (flink > .4) for (const [, k, X, Z, l] of tv.ti) if (k === 4 && l < 6) { const a = X / 20 - x, c = Z / 20 - z, d = Math.hypot(a, c); if (d < 2.2) { bx -= a * 2.2 / d; bz -= c * 2.2 / d; } }
    return gaa(bx, bz);
  },
  stunder: [2600, 9000, 14200, 21500, 31000, 36900, 38600, 43500],
  sjekk({ S, rom, gi, n, nr, ok }) {
    ok(S.fasit.rekke.length === Object.keys(S.spillere).length, 'alle skal ha en plass'); const h = Object.values(S.fasit.v), sum = h.reduce((a, b) => a + b, 0);
    if (nr < 2) { ok(sum > n * 3, `for lite kom hjem: ${sum} på ${n}`); ok(Math.max(...Object.values(gi)) >= 700, 'den beste får for lite'); } if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'ingen skal få poeng for ingenting');
    if (process.env.SNAKK && nr === 0) console.log(n, 'hjem:', h.sort((a, b) => b - a).join(' '), '| liggende', rom.sisteTv.ti.length, '|', Object.values(gi).sort((a, b) => b - a).slice(0, 12).join(' '));
  },
};
