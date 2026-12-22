import { LAATER, LOKK } from './laater.js';
import { arr } from './arrangement.js';
import { les } from './noter.js';
// De flinke kjenner igjen låta etter få toner, resten venter på mer. Noen trykker på Hjelp først.
const bot = ({ info, m, minne, t, flink, tilfeldig, L }) => {
  minne.naar ??= 2600 + (1.05 - flink) * 17000 + tilfeldig(4000); minne.vilha ??= flink < .55 && tilfeldig(100) < 60;
  if (minne.gjort || t < minne.naar) return [];
  if (minne.vilha && !minne.bedt) { minne.bedt = 1; minne.naar = t + 1300; return [{ hjelp: 1 }]; }
  minne.gjort = 1; const mulig = info.valg.map((_, i) => i).filter(i => !m?.b?.includes(i)); return [{ s: tilfeldig(100) < 35 + flink * 62 && L ? L.rett : mulig[tilfeldig(mulig.length)] }];
};
let sjekket = 0;
export default {
  bot, stunder: [1200, 5200, 9000, 13000, 19000, 25000],
  sjekk({ rom, S, ok, nr, gi }) {
    ok(S.fasit.fordi.length > 10, 'mangler forklaring'); ok(new Set(S.lek.valg).size === 4, 'like svar'); ok(!/"[li]"/.test(JSON.stringify(rom.motor.def.apent(S.lek))), 'låtnummeret skal ikke ligge åpent');
    if (nr < 2) ok(Object.values(gi).every(g => g >= 0 && g <= 1500), 'poeng utenfor grensene');
    if (sjekket++) return;
    ok(LAATER.length >= 40, 'for få låter'); ok(new Set([...LAATER.map(s => s.t), ...Object.values(LOKK).flat()]).size === LAATER.length + Object.values(LOKK).flat().length, 'samme tittel to ganger');
    for (const s of LAATER) { const p = les(s), a = arr(s, 'vanlig'), f = arr(s, 'fest-' + s.st); ok( s.fri || !p.avvik.some(([i]) => i < p.takter.length), `${s.t}: en takt har feil lengde`); ok(a.hend.every(h => Number.isFinite(h.t) && Number.isFinite(h.l)), `${s.t}: ugyldig tone`); ok(f.slutt < 15.5, `${s.t}: refrenget er for langt`); }
  },
};
