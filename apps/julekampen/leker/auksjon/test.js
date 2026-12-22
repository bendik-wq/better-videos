import { FORDELING, stemmer, hintTekst } from './server.js';
// Forventet verdi når hintet er sant, regnet ut fra den åpne fordelingen.
const snitt = (h, q) => { let s = 0, n = 0; for (const [a, l, u] of FORDELING(q)) { const m = (u - l) / 50 + 1; for (let v = l; v <= u; v += 50) if (stemmer(h, v)) { s += v * a / m; n += a / m; } } return n ? s / n : 0; };
export default {
  // De flinke byr opp til det pakka trolig er verdt, og gir seg litt før. De uvørne holder til et tilfeldig tall.
  bot({ pid, i, m, info, minne, t, flink, tilfeldig, pids }) {
    if (!m) return;
    if (minne.grense === undefined) { const uvoren = 100 + tilfeldig(1100), klok = snitt(m.regel, info.stor ? 2 : 0) * (.86 - .06 * Math.log2(Math.max(2, pids.length))) - 20, nok = pids.length > 3 ? Math.max(klok, klok > 220 ? 310 : 110) : klok; minne.grense = nok * flink + uvoren * (1 - flink); minne.start = 1500 + tilfeldig(4500); }
    if (m.s === 2) return m.f === 1 && m.rop === 0 && tilfeldig(25) === 0 ? [{ rop: tilfeldig(3) }] : [];
    if (m.f === 2) return;
    if (m.s === 0) return m.apen && t > minne.start && minne.grense > 60 ? [{ hold: 1 }] : [];
    return m.pris >= minne.grense ? [{ hold: 0 }] : [];
  },
  stunder: [2600, 6900, 11000, 15500],
  sjekk({ rom, S, gi, n, nr, ok }) {
    const f = S.fasit, L = S.lek, tv = JSON.stringify(rom.sisteTv);
    ok(!('v' in rom.sisteTv) && !/hint|kull|Verdt/.test(tv), 'verdien eller hintene lekker til TV-en');
    for (const [p, s] of Object.entries(L.sp)) ok(stemmer(s.hint, L.v), `usant hint: ${hintTekst(s.hint)} (${L.v})`), ok(!rom.mobil[p] || !('v' in rom.mobil[p]), 'verdien lekker til mobilen');
    const ulike = new Set(Object.values(L.sp).map(s => hintTekst(s.hint))).size; ok(ulike >= Math.min(n, 12) * .9, `bare ${ulike} ulike hint til ${n}`);
    if (nr === 2) ok(!f.vinner && Object.values(gi).every(g => !g), 'ingen skal vinne når ingen byr');
    if (f.vinner) ok(gi[f.vinner] === f.netto, 'poengene til vinneren må stemme med det som vises');
    if (nr < 2 && n > 2) ok(f.vinner, 'noen skal ha kjøpt pakka');
  },
};
