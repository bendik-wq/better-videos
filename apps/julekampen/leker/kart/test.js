// Robotene: vanlig kviss i tre omganger, og i den siste setter de en nål et stykke unna fasiten (dyktige nærmest), flytter den og låser.
import { bot as kviss } from '../felles/kviss.js'; import { NAAL } from './bank.js';
export default {
  bot(o) {
    const { info, minne: m, t, flink, tilfeldig, L } = o; if (!info.naal) return kviss(o); if (!L || m.ferdig) return [];
    m.om ??= 3000 + tilfeldig(9000); const r = NAAL[L.i], D = { N: 3.2, E: 9, V: 30 }[r.o], bom = () => (tilfeldig(2000) / 1000 - 1) * D * (1.08 - flink), klem = (x, a) => Math.max(-a, Math.min(a, x));
    if (!m.satt && t > m.om) { m.satt = 1; return [{ n: [klem(r.sted[0] + 2 * bom(), 80), klem(r.sted[1] + 2 * bom(), 179)] }]; }
    if (m.satt && t > m.om + 4000) { m.ferdig = 1; return [{ n: [klem(r.sted[0] + bom(), 80), klem(r.sted[1] + bom(), 179)] }, { las: 1 }]; } return [];
  },
  stunder: [1200, 2600, 3900, 5200, 11500, 16500],
  sjekk({ S, gi, ok, nr }) { const f = S.fasit; ok(Array.isArray(f.stemmer) && 'rett' in f, 'fasit mangler stemmer eller rett'); if (f.naal && f.rekke.length) ok(gi[f.rekke[0][0]] === 1000, 'nærmest skal få 1000'); if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'ingen svarte, men noen fikk poeng'); },
};
