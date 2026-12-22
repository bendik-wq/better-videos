import { TING, FLAGG, TEGN, FOTO } from './bank.js';
import { TING as MODELL } from './ting.js';
import { FLAGGENE, TEGNENE } from './kunst.js';
// De flinke tør tidlig, de andre venter til nesten alt er synlig, så bildene viser hele avsløringen
const bot = ({ info, minne, t, flink, tilfeldig, L }) => { if (minne.gjort || t < (minne.naar ??= 2200 + (1.05 - flink) * 13500 + tilfeldig(1500))) return []; minne.gjort = 1; return [{ s: tilfeldig(100) < 30 + flink * 68 && L ? L.rett : tilfeldig(info.valg.length) }]; };
export default {
  bot, stunder: [700, 2500, 5000, 7500, 10000, 13000],
  sjekk({ S, ok, nr, gi }) {
    ok(Object.keys(MODELL).join() === TING.map(r => r.id).join(), 'modellene står ikke i samme rekkefølge som i banken'); ok(FLAGGENE.join() === FLAGG.map(r => r.id).join(), 'flaggene står i feil rekkefølge'); ok(TEGNENE.slice().sort().join() === TEGN.map(r => r.id).sort().join(), 'tegn mangler');
    ok(new Set(FOTO.map(r => r.id)).size === FOTO.length, 'samme foto to ganger'); if (nr < 2) ok(Object.values(gi).every(g => g === 0 || (g >= 300 && g <= 1000)), 'poeng utenfor 300 til 1000'); ok(S.fasit.fordi.length > 10, 'mangler forklaring');
  },
};
