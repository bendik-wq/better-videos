import def, { oppgjor, regi, T } from './server.js';
import { KORT } from './kort.js';
// PROV=ran|hund|bein|sov|kull|magnet|robin|agent|bytte bestemmer hva alle gjør på bildene. KORTET=bein gir spilleren MEG et bestemt kort. Gjelder bare prøvebenken.
const { PROV, KORTET } = process.env;
if (PROV || KORTET) { const { start } = def; def.start = k => { const L = start(k), r = L.rang, v = {}, t = (i, t, o) => { v[r[i]] = { t, o: o === undefined ? null : r[o] }; }, n = r.length; if (KORTET) L.kort['p' + (process.env.MEG || 0)] = KORTET;
  if (PROV) { for (const p of r) v[p] = { t: 'lomme', o: 'x' }; ({ ran: () => { t(0, 'kull', 1); t(2, 'stor', 0); t(3, 'lomme', 0); t(4, 'agent', 2); }, hund: () => { t(0, 'hund'); t(1, 'stor', 0); t(2, 'lomme', 0); t(3, 'bein', 0); t(4, 'lomme', 0); }, bein: () => { t(0, 'hund'); t(3, 'bein', 0); }, sov: () => { delete v[r[0]]; t(2, 'stor', 0); t(3, 'lomme', 0); }, kull: () => { t(0, 'kull', 1); }, magnet: () => { t(4, 'magnet'); t(1, 'hund'); }, robin: () => { t(n - 2, 'robin'); }, agent: () => { t(3, 'stor', 1); t(4, 'agent', 3); }, bytte: () => { t(4, 'bytte', 2); t(2, 'stor', 0); } })[PROV]?.(); for (const p of r) if (v[p]?.o === 'x') delete v[p]; for (const p of r) v[p] ||= PROV === 'sov' || PROV === 'ran' || PROV === 'agent' ? undefined : { t: 'robin' in KORT && 'hund', o: null }; if (PROV === 'magnet' || PROV === 'robin' || PROV === 'kull' || PROV === 'bytte') for (const p of r) if (v[p]?.t === 'hund' && p !== r[1]) delete v[p]; L.fast = Object.fromEntries(Object.entries(v).filter(x => x[1])); }
  return L; }; const { tikk } = def; def.tikk = (k, L, t) => { if (L.fast && t > 5000) { L.valg = structuredClone(L.fast); L.til = L.f === 'valg' ? 8000 : L.til; } return tikk(k, L, t); }; }

let provd = false; const sum = o => Object.values(o).reduce((a, b) => a + b, 0), lekk = new Set();
export default {
  bot({ pid, m, minne, t, flink, tilfeldig, pids, tv }) {
    if (tv?.f === 'valg' && Object.keys(tv).some(x => !['t', 'h', 'f', 'ig', 'klar'].includes(x))) lekk.add('TV-en får for mye før avsløringen'); for (const h of tv?.h || []) if (Object.keys(h).some(x => !['t', 'p'].includes(x))) lekk.add('hendelse med for mye');
    if (!m) return; if (m.f === 'avsl') return tilfeldig(60) ? [] : [{ hopp: 1 }]; minne.naar ??= 1500 + tilfeldig(7000); if (t < minne.naar || minne.n > 1) return; minne.n = (minne.n || 0) + 1; minne.naar = t + 1500 + tilfeldig(5000); if (minne.n === 2 && tilfeldig(3)) return;
    const andre = pids.filter(p => p !== pid), x = tilfeldig(100); return [{ t: x < 22 ? 'hund' : x < 80 ? m.k : 'lomme', o: m.k === 'bytte' ? m.bm?.[0] : andre[tilfeldig(100) < 40 * flink ? 0 : tilfeldig(andre.length)] }];
  },
  stunder: (process.env.STUNDER || '1500,7000,15000,16300,17300,18700,19700,21100,22100,23500,24500,26000,27000').split(',').map(Number),
  sjekk({ S, gi, n, nr, ok, rom }) {
    ok(!lekk.size, [...lekk].join()); const L = S.lek, F = S.fasit; ok(L.f === 'avsl' && rom.ferdig, 'avsløringen ble ikke ferdig før fristen'); ok(L.til - L.fra <= T.maks, `avsløringen tok ${L.til - L.fra} ms`);
    for (const p of Object.values(S.spillere)) ok(p.poeng >= 0, 'noen havnet under 0');
    const tapt = F.flytt.filter(f => !f[1]).reduce((a, f) => a + f[2], 0); if (nr !== 4) ok(sum(gi) === -tapt, `poeng forsvant: ${sum(gi)} mot ${-tapt}`); // bare kullgaver fjerner poeng
    const ned = {}; for (const [f, t, s] of F.flytt) { ok(s > 0 && f !== t, 'rar flytting'); ned[f] = (ned[f] || 0) - s; if (t) ned[t] = (ned[t] || 0) + s; } if (nr !== 4) for (const p in gi) ok((ned[p] || 0) === gi[p], `flytt stemmer ikke med poengene til ${p}`);
    const d = {}; for (const a of L.plan) for (const p in a.d) d[p] = (d[p] || 0) + a.d[p]; if (nr !== 4) for (const p in gi) ok((d[p] || 0) === gi[p], 'det som vises, er ikke det som skjer'); let nu = { ...L.for }; for (const a of L.plan) { for (const p in a.d) nu[p] += a.d[p]; ok(Object.values(nu).every(x => x >= 0), 'under 0 midt i avsløringen'); }
    if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'ingen gjorde noe, men poeng flyttet seg'); if (nr === 5) ok(Object.values(gi).every(g => g === 0), 'null poeng skal gi null flytting');
    if (!provd) { provd = true; reglene(ok); }
  },
};
function reglene(ok) {
  const P = { a: 8000, b: 6000, c: 5000, d: 3000, e: 1000 }, R = 'abcde'.split(''), er = (v, svar, hva, poeng = P, rang = R) => { const r = oppgjor(poeng, v, rang), d = Object.fromEntries(rang.map(p => [p, r.slutt[p] - poeng[p]]).filter(x => x[1])); ok(JSON.stringify(d) === JSON.stringify(svar), `${hva}: ${JSON.stringify(d)}`); return r; }, V = o => ({ a: { t: 'agent', o: 'e' }, b: { t: 'agent', o: 'e' }, c: { t: 'agent', o: 'e' }, d: { t: 'agent', o: 'e' }, e: { t: 'agent', o: 'a' }, ...o });
  er(V({ b: { t: 'lomme', o: 'a' } }), { a: -640, b: 640 }, 'lommetyv'); er(V({ b: { t: 'stor', o: 'a' } }), { a: -1600, b: 1600 }, 'storran'); er(V({ b: { t: 'stor', o: 'a' }, a: { t: 'hund' } }), { a: 600, b: -600 }, 'vakthund');
  er(V({ b: { t: 'bein', o: 'a' }, a: { t: 'hund' } }), { a: -1200, b: 1200 }, 'kjøttbein'); { const v = V({ b: { t: 'stor', o: 'a' } }); delete v.a; er(v, { a: -800, b: 800 }, 'sovende hund'); }
  er(V({ d: { t: 'bytte', o: 'b' } }), { b: -3000, d: 3000 }, 'bytte'); er(V({ d: { t: 'bytte', o: 'b' }, b: { t: 'hund' } }), { b: 600, d: -600 }, 'bytte mot hund'); er(V({ d: { t: 'bytte', o: 'c' }, a: { t: 'stor', o: 'c' }, e: undefined }), { a: 1000, c: -2000, d: 1000 }, 'bytte etter ran');
  er(V({ b: { t: 'stor', o: 'a' }, c: { t: 'agent', o: 'b' } }), { a: -1600, c: 1600 }, 'dobbeltagent'); er(V({ b: { t: 'kull', o: 'a' } }), { a: -960 }, 'kullgave'); er(V({ e: { t: 'robin' } }), { a: -800, b: -600, d: 700, e: 700 }, 'robin');
  er(V({ b: { t: 'stor', o: 'a' }, c: { t: 'stor', o: 'a' }, d: { t: 'stor', o: 'a' } }), { a: -3180, b: 1060, c: 1060, d: 1060 }, 'taket på 40 prosent'); er({ a: { t: 'hund' }, b: { t: 'stor', o: 'a' } }, {}, 'tyv uten penger', { a: 500, b: 0 }, ['a', 'b']); er({ a: { t: 'lomme', o: 'b' }, b: { t: 'stor', o: 'a' } }, { a: -300, b: 300 }, 'gulvet tidlig', { a: 500, b: 0 }, ['a', 'b']);
  // tusen ville kupp: ingen under null, poengene bevares, og avsløringen holder tiden
  const id = Object.keys(KORT); let lengst = 0; for (let i = 0; i < 1000; i++) { const n = 2 + i % 39, r = Array.from({ length: n }, (_, j) => 'p' + j), p = Object.fromEntries(r.map(q => [q, Math.floor(Math.random() * (i % 3 ? 900 : 30)) * 10])); r.sort((a, b) => p[b] - p[a]); const v = {}; let by = 0; for (const [j, q] of r.entries()) { const t = id[Math.floor(Math.random() * id.length)]; if (Math.random() < .9 && !(t === 'bytte' && (j < 2 || by++))) v[q] = { t, o: t === 'bytte' ? r[j - 1] : r[Math.floor(Math.random() * n)] }; }
    const o = oppgjor(p, v, r), kull = o.flytt.filter(f => !f[1]).reduce((a, f) => a + f[2], 0), pl = regi(o); lengst = Math.max(lengst, pl.at(-1).t0 + pl.at(-1).D); ok(Object.values(o.slutt).every(x => x >= 0 && Number.isInteger(x)), 'vilt kupp: under null'); ok(sum(o.slutt) + kull === sum(p), `vilt kupp: poeng ble borte ${n} ${sum(p)} ${sum(o.slutt)} ${kull}`); }
  ok(lengst <= T.maks, `lengste avsløring ${lengst} ms`); console.log('regler prøvd, lengste avsløring', lengst, 'ms');
}
