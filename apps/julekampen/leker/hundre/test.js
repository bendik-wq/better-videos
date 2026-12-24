import { SPM } from './bank.js';
// Robotene skriver, bommer og trykker på forslagene omtrent som en familie i sofaen. De slår opp spørsmålet selv, så de virker også i et ekte show.
const TULL = ['Ost', 'En traktor', 'Tante Olga', 'Potet', 'Elgen', 'Ingenting', 'Vaffel', 'Sokkeskuffen', 'Kongen', 'Badekar', 'Lue'], sjekket = {}; let lekk = '';
export default {
  bot({ m, minne, t, flink, tilfeldig, tv, info }) {
    if (!m || !m.s || !['svar', 'tyv'].includes(m.f)) return; const q = SPM.find(x => x.s === m.s), igjen = m.pl.flatMap((p, i) => p ? [] : [i]), noe = m.q + m.f, tyv = m.f === 'tyv'; if (!q) return;
    if (tv?.s === m.s && tv.q === m.q) { const { fo, ...rest } = m, a = JSON.stringify([rest, info, { ...tv, h: 0 }]); tv.pl.forEach((p, i) => { if (!p && !m.pl[i] && a.includes(JSON.stringify(q.svar[i].x))) lekk = q.svar[i].x; }); }
    if (minne.noe !== noe) { minne.noe = noe; minne.n = t + (tyv ? 3000 : 6000) + (1 - flink) * 5000 + tilfeldig(tyv ? 5000 : 9000); minne.k = t + (tyv ? 3000 : 1500) + tilfeldig(6000); }
    if (tyv && m.j !== m.tyv) return tilfeldig(30) ? [] : [{ hei: 1 }]; const ut = [];
    if (t > minne.n) {
      minne.n = t + 5000 + (1 - flink) * 6000 + tilfeldig(7000); const j = igjen[Math.min(tilfeldig(igjen.length || 1), tilfeldig(igjen.length || 1))];
      if (j !== undefined && tilfeldig(100) < (tyv ? 8 + flink * 14 : 18 + flink * 45)) { const o = q.svar[j].ord; ut.push({ g: o[tilfeldig(o.length)].replace(/[«»!?…]/g, '') }); } else ut.push({ g: tilfeldig(3) ? q.feil[tilfeldig(q.feil.length)].replace(/[«»]/g, '') : TULL[tilfeldig(TULL.length)] });
    }
    if (m.fo?.length && m.pa === 0 && t > minne.k) { minne.k = t + 1500 + tilfeldig(6000); const bra = m.fo.filter(f => q.svar.some(s => s.x === f[1])); ut.push({ f: (tilfeldig(100) < flink * (tyv ? 25 : 55) && bra.length ? bra[tilfeldig(bra.length)] : m.fo[tilfeldig(m.fo.length)])[0] }); }
    return ut;
  },
  stunder: [2500, 11000, 19000, 30000, 34000, 48000, 68000],
  sjekk({ S, gi, n, nr, ok }) {
    ok(!lekk, 'et skjult svar lekker: ' + lekk); lekk = ''; const L = S.lek, F = S.fasit, st = sjekket[n] ||= { kupp: 0, sjanse: 0 };
    ok(L.lag.length === 2 && Math.abs(L.lag[0].p.length - L.lag[1].p.length) <= 1, 'lagene er ujevne'); ok(new Set(L.spm).size === 3, 'samme spørsmål to ganger');
    if (nr < 2) { ok(F.sum[0] + F.sum[1] > 100 || n < 4, `nesten ingen svar funnet: ${F.sum}`); if (F.v >= 0 && n > 2) { const s = i => { const g = F.lag[i].p.filter(p => p in gi).map(p => gi[p]); return g.reduce((a, b) => a + b, 0) / g.length; }; ok(Math.abs(F.sum[0] - F.sum[1]) < 60 || s(F.v) > s(1 - F.v), `vinnerlaget fikk færrest poeng: ${F.sum} ${Math.round(s(0))}/${Math.round(s(1))}`); } st.kupp += F.kupp.length; }
    if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'poeng uten å ha gjort noe'); ok(Object.values(gi).every(g => g <= 1400), 'for mange poeng');
  },
};
