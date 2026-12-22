import { lagNoter, START } from './felles.js';
import def from './server.js';
const gauss = r => Math.sqrt(-2 * Math.log(1 - r(1e6) / 1e6 || 1e-9)) * Math.cos(6.283 * r(1e6) / 1e6);
export default {
  // Roboten planlegger trykkene sine: flinke treffer oftere, jevnere og på riktig bjelle. Alle har sin egen faste forsinkelse.
  bot({ i, info, minne, t, flink, tilfeldig: r }) {
    if (!info) return; if (!minne.plan) minne.plan = lagNoter(info.speil).filter(() => r(1000) / 1000 < .6 + .39 * flink).map(([n, l]) => ({ t: Math.round(n + (i % 5 - 2) * 35 + gauss(r) * (78 - 52 * flink)), b: r(1000) / 1000 < (1 - flink) * .09 ? r(4) : l })).sort((a, b) => a.t - b.t);
    const ut = []; while (minne.plan[0]?.t <= t) ut.push(minne.plan.shift()); return ut;
  },
  stunder: [900, 3300, 9000, 17400, 24000, 33900],
  sjekk({ S, gi, n, nr, ok }) {
    ok(S.fasit.rekke.length === Object.keys(gi).length, 'alle skal være med i lista'); if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'den som ikke rører mobilen, skal få 0');
    if (nr !== 0 || n !== 2) return;
    // Egen prøve: ville trykk skal lønne seg dårligere enn ingen trykk, en stor fast forsinkelse skal rettes opp, og påståtte tider skal ikke kunne misbrukes.
    const k = { pids: ['ro', 'vill', 'takt', 'hamrer', 'sen', 'presis', 'juks'], tilfeldig: m => Math.floor(Math.random() * m), hendelse() {} }, L = def.start(k), ns = lagNoter(L.speil);
    for (let t = 0, x = 0; !def.tikk(k, L, t); t += 20, x++) {
      if (x % 5 === 0) def.inn(k, L, 'vill', { b: x % 4, t }, t); if (x % 18 === 0) for (const b of [0, 1, 2, 3]) def.inn(k, L, 'takt', { b, t }, t); if (x % 5 === 0) def.inn(k, L, 'hamrer', { b: 2, t }, t);
      for (const [n, b] of ns) { if (n + 140 > t - 20 && n + 140 <= t) def.inn(k, L, 'sen', { b, t }, t); if (n > t - 20 && n <= t) def.inn(k, L, 'presis', { b, t }, t); if (n + 600 > t - 20 && n + 600 <= t) def.inn(k, L, 'juks', { b, t: n }, t); } def.tv(k, L, t);
    }
    const g = def.fasit(k, L).gi; console.log('   prøve:', JSON.stringify(g)); for (const p of ['vill', 'takt', 'hamrer']) ok(g[p] < g.ro, `${p} trykking lønner seg: ${g[p]}`); ok(g.sen > 750, `fast forsinkelse blir ikke rettet opp: ${g.sen}`); ok(g.presis >= 1000, `perfekt spill gir bare ${g.presis}`); ok(g.juks <= 0, `gamle tider godtas: ${g.juks}`); ok(START > 0, '');
  },
};
