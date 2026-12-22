export default {
  // Roboten tenker litt, løser oppgaven og kaster til en tilfeldig. De uflinke er trege og bommer oftere.
  bot({ m, minne, t, flink, tilfeldig }) {
    if (!m) return; const vent = () => { minne.neste = t + 180 + (1 - flink) * 900 + tilfeldig(200); };
    if (m.ut) { if (m.vent > 0 || !m.g.length) return; if (!minne.kil) minne.kil = t + 200 + tilfeldig(2500); if (t < minne.kil) return; minne.kil = 0; return [{ kil: m.g[tilfeldig(m.g.length)].i }]; }
    if (!m.min) { minne.nr = 0; return; }
    if (minne.nr !== m.o.nr) { minne.nr = m.o.nr; vent(); minne.neste += 350; return; } if (t < minne.neste) return; vent(); const o = m.o, bom = tilfeldig(100) / 100 > flink + .25;
    if (m.kil.length) return [{ vift: m.kil[0].n }];
    if (o.klar) return m.valg.length ? [{ til: m.valg[tilfeldig(m.valg.length)] }] : [];
    if (o.type === 'dra') return [{ nr: o.nr, dra: bom ? tilfeldig(4) : o.r }];
    if (o.type === 'trykk') { minne.neste = t + 100 + (1 - flink) * 250; return [{ nr: o.nr, tapp: o.igjen[0] }]; }
    if (!o.hold) return [{ nr: o.nr, hold: bom ? tilfeldig(4) : o.f }];
  },
  stunder: [900, 3000, 4600, 6400, 9000, 12500, 17000, 23000, 32000, 42000],
  sjekk({ S, n, nr, ok, rom }) { if (nr < 3) { ok(S.fasit.rekke.length === n, 'alle skal ha en plass'); ok(new Set(S.fasit.rekke).size === n, 'ingen skal stå to ganger'); } if (nr < 3) ok(S.fasit.vinnere.length >= 1 && S.fasit.vinnere.length <= (n > 30 ? 8 : n > 12 ? 4 : 1), `for mange igjen: ${S.fasit.vinnere.length} (${n} spillere, runde ${nr})`); ok(!/sprekk|vist/.test(JSON.stringify(rom.sisteTv) + JSON.stringify(rom.mobil)), 'lunta er hemmelig'); },
};
