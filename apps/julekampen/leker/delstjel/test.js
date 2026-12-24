import def, { oppgjor, lagPar, T, KULL, POTT } from './server.js';
import { BOBLER, RYKTE } from './bobler.js';
import { oppsett } from './plan.js';
// Bare for prøvebenken. PROV=ds,ss,dd,sd|ss,… tvinger valgene per rom (første omgang | andre). STUNDER=… bestemmer når det tas bilder.
const { PROV, STUNDER } = process.env;
if (PROV) { const om = PROV.split('|').map(x => x.split(',')), { tikk } = def; def.tikk = (k, L, t, dt) => { if (L.f === 'avs' || (L.f === 'valg' && L.til - t < 300)) L.par.forEach((p, n) => { const v = (om[L.o] || om[0])[n % (om[L.o] || om[0]).length]; if (!L.res[n]) p.forEach((q, j) => { if (q !== KULL && v[j] !== '-') L.valg[q] = v[j]; }); }); return tikk(k, L, t, dt); }; }

const lekk = new Set(), sum = o => Object.values(o).reduce((a, b) => a + b, 0); let provd = false;
export default {
  bot({ i, m, minne, flink, tilfeldig, tv }) {
    // Lekkasjevakt: ingen skal få vite noe om valgene før skiltet er snudd
    if (tv?.f === 'valg' || tv?.f === 'par') { if (Object.keys(tv).some(x => !['t', 'h', 'f', 'o', 'u', 'v', 'l', 'b'].includes(x))) lekk.add('TV-en får for mye før avsløringen'); if (tv.f === 'valg' && tv.h?.length) lekk.add('hendelse før avsløringen'); }
    if (tv?.f === 'avs') tv.r.forEach((r, n) => { const a = tv.akt.findIndex(x => x.includes(n)); if (a > tv.a && r !== '__') lekk.add('et rom er avslørt for tidlig'); });
    if (m && (m.f === 'valg' || m.f === 'par') && Object.keys(m).some(x => !['t', 'f', 'o', 'ig', 'sum', 'mot', 'valg', 'laas', 'ord', 'b', 'eb'].includes(x))) lekk.add('mobilen får for mye før avsløringen');
    if (!m) return; if (m.f === 'avs') return m.kast && !tilfeldig(6) ? [{ k: 1 }] : [];
    if (m.f !== 'valg') { minne.o = -1; return; } const u = T.valg - m.ig, ut = [];
    if (minne.o !== m.o) Object.assign(minne, { o: m.o, prat: 500 + i * 700 % 4100, velg: 3000 + (i * 1300) % 6500, laas: i === 5 ? 1e9 : 6000 + (i * 1700) % 8200, valgt: 0, laast: 0, n: 0 }); // nummer fem låser aldri, så hele tida brukes på bildene
    if (u > minne.prat && minne.n < 5) { minne.n++; minne.prat += 2300 + tilfeldig(1500); ut.push({ b: (i + minne.n) % 4 }); }
    if (u > minne.velg && !minne.valgt) { minne.valgt = 1; ut.push({ v: tilfeldig(100) < 25 + 40 * flink ? 's' : 'd' }); }
    if (u > minne.laas && !minne.laast) { minne.laast = 1; ut.push({ l: 1 }); }
    return ut;
  },
  stunder: (STUNDER || '900,2300,4600,9000,16500,20500,21400,22300,25000,33500,35500,39500,50000,54400,55300,57600').split(',').map(Number),
  sjekk({ S, gi, n, nr, ok, rom, flink }) {
    ok(!lekk.size, [...lekk].join()); const L = S.lek, F = S.fasit; ok(rom.ferdig && L.f === 'slutt', 'leken ble ikke ferdig før fristen');
    for (const p in gi) { const h = F.u[p] || [], g = h.reduce((a, x) => a + x[3], 0); ok(h.length === 2, `${p} spilte ${h.length} omganger`); ok(g === gi[p], 'poengene stemmer ikke med omgangene'); h.forEach(([mot, a, b, g], o) => { ok(g === oppgjor(POTT[o], a, b)[0], 'feil oppgjør'); if (mot !== KULL && F.u[mot]) ok(F.u[mot][o][0] === p && F.u[mot][o][1] === b, 'motparten er ikke enig'); }); }
    const antall = Math.ceil(n / 2); ok(sum(gi) <= antall * 2400, 'mer penger enn det var i kistene');
    if (nr === 2) for (const p in gi) ok(F.u[p].every(x => x[1] === 'd'), 'den som ikke rører mobilen, skal dele');
    if (n > 3 && nr !== 4) for (const p in gi) ok(F.u[p][0][0] !== F.u[p][1][0], 'samme motpart to ganger'); if (n === 3 && nr < 4) ok(Object.values(F.u).filter(h => h.every(x => x[0] === KULL)).length === 0, 'Kullnissen to ganger på samme spiller');
    void flink; if (!provd) { provd = true; reglene(ok); }
  },
};
function reglene(ok) {
  ok(String([oppgjor(800, 'd', 'd'), oppgjor(800, 's', 'd'), oppgjor(800, 'd', 's'), oppgjor(800, 's', 's')]) === '400,400,800,0,0,800,0,0', 'reglene for oppgjøret');
  for (const b of BOBLER) ok(b[0].length <= 24, `for lang boble: ${b[0]}`); ok(RYKTE.length === 5, 'rykter');
  for (let P = 1; P <= 20; P++) { const o = oppsett(P), l = o.akter.flat(); ok(l.length === P && l.every((x, i) => x === i), `akter for ${P}`); ok(o.akter.length <= 4 && o.kol * o.rad >= P, `for mange akter for ${P}`); for (const a of o.akter) ok(new Set(a.map(n => Math.floor(n / o.kol))).size === 1 && a.at(-1) - a[0] === a.length - 1, 'en akt må være naboer'); }
  // tusener av trekninger med tilfeldige poeng: alle med én gang, aldri samme motpart to ganger når det går an
  const stokk = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let i = 0; i < 4000; i++) {
    const n = 2 + i % 39, pids = Array.from({ length: n }, (_, j) => 'p' + j), p = Object.fromEntries(pids.map(q => [q, Math.floor(Math.random() * 20) * 100])), borte = new Set(i % 5 ? [] : pids.filter(() => Math.random() < .3)), o = { poeng: q => p[q], stokk, paa: q => !borte.has(q) };
    const en = lagPar(pids, o), to = lagPar(pids, { ...o, forrige: en }); for (const l of [en, to]) ok(l.flat().filter(x => x !== KULL).sort().join() === [...pids].sort().join() && l.flat().filter(x => x === KULL).length === n % 2, 'noen mangler i parene');
    if (n > 2 && !borte.size) { const m = {}; for (const [a, b] of en) { m[a] = b; m[b] = a; } ok(to.every(([a, b]) => a === KULL || b === KULL ? m[a === KULL ? b : a] !== KULL : m[a] !== b), `samme par to ganger med ${n}`); }
    const leder = pids.reduce((a, b) => p[b] > p[a] ? b : a); ok(p[to.at(-1).filter(x => x !== KULL).reduce((a, b) => p[b] > p[a] ? b : a)] === p[leder], 'lederen skal komme sist');
  }
}
