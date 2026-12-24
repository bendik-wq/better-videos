import { TID, GULL, SLAG, BAER, KJEGLE, iLyset } from './server.js';
export default {
  // Roboten ser det en spiller ser: TV-en og mobilen. De flinke unngår lyset, takler tyver og passer på gullet. De uflinke surrer.
  bot({ pid, m, info, minne, t, flink, tilfeldig, tv }) {
    const q = tv?.sp?.[pid]; if (!m || !q || t < (minne.neste || 0)) return; minne.neste = t + (m.f & 24 ? 40 : 90 + (1 - flink) * 430);
    const x = q[0] / 20, z = q[1] / 20, meg = info.hjem[pid], n = q[2].length, rnd = () => tilfeldig(1000) / 1000, gaa = (a, b, stopp = 0) => { const d = Math.hypot(a - x, b - z) || 1, s = d < stopp ? 0 : Math.min(1, d * 1.6) * (.6 + flink * .4); return { x: Math.round((a - x) / d * s * 100) / 100, y: Math.round((b - z) / d * s * 100) / 100 }; };
    if (m.f & 3) return; const tyv = [...q[2]].some(c => { const f = parseInt(c, 36) % 20 - 1; return f >= 0 && f !== meg; }), rest = TID * 1000 - t;
    if (m.f & 24) { minne.lys ??= t + 300 + rnd() * (1.25 - flink) * 900; if (t > minne.lys) return [{ x: 0, y: 0 }]; } else minne.lys = undefined; // står stille som en snømann, om man er rask nok i hodet
    if (rnd() > flink + .42) { const a = rnd() * 6.283; return [{ x: Math.cos(a) * .7, y: Math.sin(a) * .7 }]; }
    const ute = [], h = info.hj[meg], hd = Math.hypot(h[0] - x, h[1] - z);
    // Takling: den nærmeste som bærer noe, helst en som har vært i min egen slede
    if (!m.kl && rnd() < .05 + flink * .15) { let b = null, bd = 3.3; for (const [id, o] of Object.entries(tv.sp)) { if (id === pid || info.hjem[id] === meg || o[3] & 3 || !o[2]) continue; const d = Math.hypot(o[0] / 20 - x, o[1] / 20 - z) - (/[k-w]/.test(o[2]) ? 1 : 0); if (d < bd) { bd = d; b = o; } } if (b && !(n === BAER && tyv)) { const v = gaa(b[0] / 20, b[1] / 20); ute.push(v, { takl: 1 }); return ute; } }
    if (n && (n === BAER || rest < hd / 3.4 * 1000 + 2500 || (/[k-w]/.test(q[2])) || (n > 1 && hd < 4) || rnd() < .02)) { minne.mal = null; return [gaa(h[0], h[1], 1.9)]; }
    // Hva lønner det seg å gå etter? Verdi per sekund, og de flinke styrer unna lykta med tjuvgods
    const lys = (a, b) => tv.va.some(w => iLyset({ x: w[0] / 20, z: w[1] / 20, v: w[2] }, a, b, 1.2)); let best = -1, mal = null; const proev = (a, b, verdi, stopp, tjuv) => { const d = Math.hypot(a - x, b - z), s = verdi / (1.6 + d / 5) * (tjuv && flink > .45 && lys(a, b) ? .25 : 1) * (minne.mal && minne.mal[0] === a && minne.mal[1] === b ? 1.35 : 1) * (.8 + rnd() * .4); if (s > best) { best = s; mal = [a, b, stopp]; } };
    if (tv.hg) proev(0, 0, 1.5 * Math.min(BAER - n, tv.hg), 1.2); for (const [, g, X, Z] of tv.li) proev(X / 20, Z / 20, /[k-w]/.test(g) ? 7 : 1.5, 0); tv.sl.forEach((v, i) => { if (i !== meg && v) proev(info.hj[i][0], info.hj[i][1], v >= 100 ? 5.5 : Math.min(BAER - n, v) * (.75 + flink * .3) * (1 + v * .03), 1.9, 1); });
    if (!mal) return [gaa(h[0], h[1], 2.6)]; minne.mal = mal; return [gaa(...mal)];
  },
  stunder: [900, 4200, 10000, 17500, 26000, 35000, 42700, 47000, 53000, 61500],
  sjekk({ S, rom, gi, n, nr, ok }) {
    const L = S.lek, baerer = Object.values(L.sp).reduce((s, p) => s + p.b.length, 0), alt = L.haug + L.ting.length + baerer + L.hj.reduce((s, h) => s + h.n + h.g, 0);
    if (nr !== 4) ok(alt === L.h0 + L.hj.length * 2 + 1, `gaver ble borte eller laget: ${alt} mot ${L.h0 + L.hj.length * 2 + 1}`); ok(S.fasit.eiere.flat().length === Object.keys(S.spillere).length, 'alle skal ha en slede');
    if (nr < 2) { ok(Math.max(...Object.values(gi)) >= 900, 'den beste får for lite'); ok(S.fasit.v.reduce((a, b) => a + b, 0) > L.hj.length * 3, 'for få gaver kom i sledene'); } if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'ingen skal få poeng for ingenting');
    if (process.env.SNAKK && nr < 2) console.log(n, 'sleder', S.fasit.v.join(' '), '| haug', L.haug, 'løse', L.ting.length, '| stjålet', Object.values(S.fasit.stj).reduce((a, b) => a + b, 0), 'tatt', Object.values(S.fasit.tatt).reduce((a, b) => a + b, 0), '|', Object.values(gi).sort((a, b) => b - a).slice(0, 12).join(' '));
  },
};
