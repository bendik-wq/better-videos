import def, { TUR } from './server.js';
import { BANK } from './sporsmal.js';
import { KAT } from './emner.js';
// Bare prøvebenken: TYPE=bombe,,tyveri tvinger fram kortene i den rekkefølgen, SP=<nummer> ett bestemt spørsmål og LAG=2 deler spillerne i lag.
if (process.env.TYPE) { const { inn, tikk } = def, l = process.env.TYPE.split(','); const pakk = f => (k, L, ...r) => { if (L.f === 'velg') { const x = l[L.tur] || '', i = Array.isArray(r) && r[1]?.k; for (let j = 0; j < 25; j++) if (L.apne[j] === '.') L.kort[j] = x; L.spes = x ? 0 : 2; } return f(k, L, ...r); }; def.inn = pakk(inn); def.tikk = pakk(tikk); }
if (process.env.SP) { const { tikk } = def, i = +process.env.SP; def.tikk = (k, L, t) => { const foer = L.nr, r = tikk(k, L, t); if (L.f === 'spor' && L.nr !== foer) { L.i = i; L.valg = k.stokk(BANK[i].valg); L.rett = L.valg.indexOf(BANK[i].valg[0]); } return r; }; }
if (process.env.LAG) def.start = (s => k => { const f = k.spiller, n = +process.env.LAG; k.spiller = p => { const x = f(p); return x && { ...x, lag: +p.slice(1) % n }; }; return s(k); })(def.start);
const feil = [], sett = new Set(); let sagt = 0; const turer = {}, typer = {}; let spill = 0, spesielle = 0;
for (const q of BANK) { const si = x => feil.push(`«${q.tekst}»: ${x}`); if (q.valg.length !== 4 || q.valg.some(v => !v) || new Set(q.valg.map(v => v.toLowerCase())).size !== 4) si('må ha fire ulike svar'); if (q.tekst.length > 86) si('for langt spørsmål'); if (q.valg.some(v => v.length > 34)) si('for langt svar'); if (!q.fordi || q.fordi.length > 90) si('forklaringen mangler eller er for lang'); if (sett.has(q.tekst)) si('finnes to ganger'); sett.add(q.tekst); }
for (const { id } of KAT) for (const n of [1, 2, 3, 4, 5]) { const a = BANK.filter(q => q.kat === id && q.niva === n).length; if (a < 3) feil.push(`${id} har bare ${a} på nivå ${n}`); }
export default {
  bot({ pid, m, minne, t, flink, tilfeldig, info, L }) {
    if (!m || !info) return []; if (minne.nr !== m.nr) { minne.nr = m.nr; minne.gjort = 0; minne.naar = t + 900 + tilfeldig(m.f === 'spor' ? 7000 : m.f === 'velg' ? 3800 : 2600) * (1.35 - flink); }
    if (minne.gjort || t < minne.naar || info.nr !== m.nr) return []; minne.gjort = 1; const meg = info.velger === pid;
    if (m.f === 'velg') { const l = [...info.apne].map((c, i) => c === '.' ? i : -1).filter(i => i >= 0), rad = Math.min(4, Math.max(0, Math.round(flink * 3 + tilfeldig(3) - .6))), r = l.filter(i => (i / 5 | 0) === rad); if (meg) return [{ k: (r.length ? r : l)[tilfeldig((r.length ? r : l).length)] }]; return tilfeldig(3) ? [] : [{ k: l[tilfeldig(l.length)] }]; }
    if (m.f === 'kast' && meg && info.maal?.length) return tilfeldig(12) ? [{ m: tilfeldig(Math.min(4, info.maal.length)) }] : [];
    if (m.f === 'spor') { const klarer = [96, 45 + flink * 52, 20 + flink * 62, 5 + flink * 50, flink * 38][(info.niva || 1) - 1]; return [{ s: tilfeldig(100) < klarer && L ? L.rett : tilfeldig(4) }]; } // jo flere poeng, desto vanskeligere, også for robotene
    return [];
  },
  stunder: (process.env.STUNDER || '2600,6000,9000,14000,20000,26000').split(',').map(Number),
  sjekk({ rom, S, gi, n, nr, ok }) {
    const L = S.lek, Fa = S.fasit; if (!sagt) { sagt = 1; console.log(`${BANK.length} spørsmål: ${KAT.length} emner, ${[1, 2, 3, 4, 5].map(x => BANK.filter(q => q.niva === x).length).join('/')} per nivå`); feil.forEach(f => ok(false, f)); }
    spill++; spesielle += L.spes; turer[L.tur + 1] = (turer[L.tur + 1] || 0) + 1; for (const c of L.apne) if (c !== '.') typer[c] = (typer[c] || 0) + 1; if (spill % 30 === 0) console.log(`turer: ${JSON.stringify(turer)}, kort: ${JSON.stringify(typer)}, overraskelser per spill: ${(spesielle / spill).toFixed(1)}`);
    ok([...L.apne].filter(c => c !== '.').length === L.tur + 1, 'ett kort per tur'); ok(nr > 2 || L.tur + 1 >= (nr === 2 ? 5 : TUR), `bare ${L.tur + 1} turer`); if (nr < 2) ok(L.spes >= 2 && L.spes <= 3, `${L.spes} overraskelser`); ok(Fa.kort.length === 25 && Fa.kat.length === 5, 'veggen mangler i fasiten');
    ok(Object.values(gi).every(g => Math.abs(g) <= 4000), 'urimelig mange poeng'); for (const [a, b, s] of Fa.flytt) ok(a !== b && s > 0 && s <= 1000, 'rart tyveri'); if (nr < 2) { const forst = Object.keys(L.har), sist = Object.entries(S.spillere).sort((a, b) => (a[1].poeng - a[1].pluss) - (b[1].poeng - b[1].pluss)).slice(0, Math.min(n, TUR)).map(x => x[0]); if (!process.env.LAG) ok(sist.every(p => forst.includes(p)), 'de som ligger sist, skal få velge'); }
  },
};
