import { sving, periode, SLINGRING } from './server.js';
// Roboten sikter på neste gang plata er midt over toppen, og bommer med flere millisekunder jo mindre flink den er.
export default {
  bot({ m, h, minne: q, t, flink, tilfeldig }) {
    if (h && h.n) q.m = h; if (m && (!q.m || m.n >= q.m.n)) q.m = m; const s = q.m; if (!s || t < s.s) return;
    if (q.n !== s.n) {
      q.n = s.n; const P = periode(s.et), tx = s.topp[s.topp.length - 3] / 100, r = () => tilfeldig(1000) / 1000, kryss = [];
      for (let u = 60, f = sving(60, s.et, s.n) - tx; u < P * 3; u += 4) { const g = sving(u, s.et, s.n) - tx; if (f * g <= 0) kryss.push(u); f = g; }
      const feil = (r() + r() + r() - 1.5) * 2 * (14 + (1 - flink) * 105), vent = r() > flink ? 1 + tilfeldig(2) : 0; q.u = Math.max(0, (kryss[vent] || 500) + feil);
    }
    if (t - s.s >= q.u) return [{ n: s.n, u: Math.round(q.u) }, { n: s.n, u: 0 }];
  },
  stunder: [2100, 6000, 13000, 24000, 34000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    ok(S.fasit.rekke.length === n - (nr === 4 && n > 3 ? 1 : 0), 'alle skal ha en plass'); ok(S.lek.rull > 100, 'TV-rundgangen står');
    if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'den som ikke gjør noe, skal ikke få poeng');
    if (nr < 2) { const h = S.fasit.rekke.map(r => r[1]); ok(h[0] > 11 && h[0] < 45, `rar høyde på vinneren: ${h[0]}`); if (process.env.VIS) console.log(n, 'høyder', h.join(' '), 'bom', Object.values(S.lek.sp).map(p => p.bom).join(' '), 'perfekt', Object.values(S.lek.sp).map(p => p.per).join(' ')); }
    ok(SLINGRING <= 200, 'for romslig slingring');
  },
};
