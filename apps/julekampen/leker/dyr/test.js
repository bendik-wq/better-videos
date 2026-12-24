import { DYR, KATT } from '../felles/dyr/dyr.js';
import { ANGRIP, TISS, VAKT, skaal, oppgjor } from './regler.js';
const lik = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export default {
  // Flinke roboter går etter de fulle skålene og varierer, svake velger på måfå
  bot({ pid, i, m, minne, t, flink, tilfeldig, pids }) {
    if (!m) return [];
    if (m.f === 'adopter') { if (!m.d && t > 1200 + i * 350 && !minne.valgt) { minne.valgt = 1; return [{ dyr: tilfeldig(DYR.length) }]; } return []; }
    if (m.f !== 'valg') return []; const n = 'v' + m.r; if (minne[n] === undefined) minne[n] = t + 1500 + tilfeldig(6500); if (m.v || t < minne[n]) return [];
    const andre = pids.filter(p => p !== pid && m.b[p] != null).sort((a, b) => m.b[b] - m.b[a]); if (!andre.length) return [{ t: VAKT }];
    const o = tilfeldig(100) < flink * 70 ? andre[tilfeldig(Math.min(3, andre.length))] : andre[tilfeldig(andre.length)], x = tilfeldig(100); minne[n] = 1e9; return [x < 42 ? { t: ANGRIP, o } : x < 74 ? { t: TISS, o } : { t: VAKT }];
  },
  stunder: [3000, 11000, 22000, 27000, 31500, 34000, 44000, 52000, 56000, 70000, 78000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    const f = S.fasit; ok(f.rekke.length && Object.values(gi).every(Number.isFinite), 'mangler resultat'); ok(Object.keys(f.dyr).length === rom.motor.k.pids.length, 'noen mangler dyr');
    const inn = rom.motor.k.pids.reduce((s, p) => s + S.lek.inn[p], 0), b = rom.motor.k.pids.reduce((s, p) => s + S.lek.b[p], 0); if (nr < 3) ok(b >= inn + 500 * n - 10 && b <= inn + 500 * n + n * 700, `poeng har forsvunnet eller oppstått: ${b} mot ${inn + 500 * n}`);
    for (const p of rom.motor.k.pids) ok(gi[p] >= -S.lek.inn[p] - 1 && S.lek.b[p] >= 0, 'noen har tapt mer enn det som lå i skåla');
    if (nr || n !== 7) return; // reglene, én og én
    const B = { a: 1000, b: 1000, c: 1000 }, D = { a: 4, b: 4, c: 4 }, sp = (valg, d = {}, r = 0, liv = {}) => oppgjor(B, valg, { ...D, ...d }, liv, r, ['a', 'b', 'c']), H = { a: 5 }; void H;
    const e = (valg, d, r, liv) => sp(valg, { a: 7, b: 7, c: 7, ...d }, r, liv).akter.filter(q => q.t !== 'k');
    ok(e({ a: { t: 'a', o: 'b' }, b: { t: 'v' }, c: { t: 'v' } })[0].k === 'bitt', 'vakt skal slå angrep'); ok(e({ a: { t: 'a', o: 'b' }, b: { t: 't', o: 'c' }, c: { t: 'v' } }).some(q => q.k === 'midt'), 'angrep skal slå tiss');
    ok(e({ a: { t: 't', o: 'b' }, b: { t: 'v' }, c: { t: 'v' } })[0].k === 'blaut', 'tiss skal slå vakt'); ok(e({ a: { t: 'a', o: 'b' }, b: { t: 'v' }, c: { t: 'v' } }, { a: 2 })[0].k === 'snek', 'reven skal snike seg forbi');
    ok(e({ a: { t: 'a', o: 'b' }, b: { t: 'v' }, c: { t: 'v' } }, { b: KATT }, 0, { b: 1 })[0].k === 'bom', 'katten skal ha ett liv til gode'); ok(e({ a: { t: 't', o: 'b' }, b: { t: 'v' }, c: { t: 'v' } }, { b: 6 })[0].n < 0, 'grisen skal tjene på tiss');
    ok(e({ a: { t: 'a', o: 'b' }, b: { t: 'a', o: 'a' }, c: { t: 'v' } })[0].k === 'slaas', 'gjensidig angrep skal bli slåsskamp'); ok(e({ a: { t: 't', o: 'b' }, b: { t: 'v' }, c: { t: 'v' } }, { a: 5 })[0].l?.length === 2, 'elgen skal treffe alle'); ok(lik(skaal(0), { inn: 0, b: 500 }), 'tom skål');
  },
};
