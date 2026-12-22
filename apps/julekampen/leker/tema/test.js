import def, { finnTyveri } from './server.js';
import { BANK } from './sporsmal.js';
import { TEMA } from './navn.js';
import { existsSync, readFileSync } from 'node:fs';
// SP=<nummer> tvinger fram ett bestemt spørsmål på bildene, og LEDER=1 gir alle poeng så det er noe å stjele. Gjelder bare prøvebenken.
if (process.env.SP) { const { start, tikk } = def, i = +process.env.SP, q = BANK[i]; def.start = k => { const L = start(k); if (!L.tema.includes(q.tema)) L.tema[1] = q.tema; return L; }; def.tikk = (k, L, t) => { const f = L.f, r = tikk(k, L, t); if (L.i !== null && L.i !== i) { L.valgt = L.tema.indexOf(q.tema); L.i = i; L.valg = k.stokk(q.valg); L.rett = L.valg.indexOf(q.valg[0]); k.apentEndret(); } return r; }; }
const feil = []; const ord = new Set();
for (const [i, q] of BANK.entries()) { const si = x => feil.push(`spørsmål ${i} (${q.tekst}): ${x}`); if (q.valg.length !== 4 || new Set(q.valg.map(v => v.toLowerCase())).size !== 4) si('må ha fire ulike svar'); if (q.tekst.length > 75) si('for langt spørsmål'); if (q.valg.some(v => v.length > 34)) si('for langt svar'); if (!q.fordi || q.fordi.length > 90) si('forklaringen mangler eller er for lang'); if (ord.has(q.tekst + q.b)) si('finnes to ganger'); ord.add(q.tekst + q.b); if (/^F:/.test(q.b)) si('mangler fotografi'); const f = /^foto (\d+)/.exec(q.b); if (f && !existsSync(new URL(`./bilder/${f[1]}.webp`, import.meta.url))) si('fotografiet finnes ikke'); }
{ const t = readFileSync(new URL('./tegninger.js', import.meta.url), 'utf8'); for (const q of BANK) if (q.b && !q.b.startsWith('foto') && !new RegExp(`^  ${q.b.split(' ')[0]}\\(d`, 'm').test(t)) feil.push('mangler tegningen ' + q.b); }
for (const t of TEMA) for (const n of [1, 2]) { const a = BANK.filter(q => q.tema === t && q.niva === n).length; if (a < 4) feil.push(`${t} har bare ${a} på nivå ${n}`); }
let sagt = false;
export default {
  bot({ pid, m, minne, t, flink, tilfeldig, tv, L }) {
    if (!m) return []; if (minne.f !== m.f) { minne.f = m.f; minne.naar = t + 1300 + tilfeldig(m.f === 'velg' ? 2500 : 6500) * (1.35 - flink); minne.gjort = 0; }
    if (minne.gjort || t < minne.naar) return []; minne.gjort = 1;
    if (m.f === 'velg' && m.v === pid) return [{ v: tilfeldig(3) }];
    if (m.f === 'spor') return [{ s: tilfeldig(100) < 25 + flink * 70 && L ? L.rett : tilfeldig(4) }];
    return [];
  },
  stunder: (process.env.STUNDER || '1500,5000,6900,9900,13500').split(',').map(Number),
  sjekk({ rom, S, gi, n, nr, ok }) {
    const F = S.fasit, r = F.flytt[0]; if (!sagt) { sagt = true; console.log(`${BANK.length} spørsmål, ${BANK.filter(q => q.b.startsWith('foto')).length} med fotografi, ${BANK.filter(q => q.b && !q.b.startsWith('foto')).length} med tegning`); feil.forEach(f => ok(false, f)); }
    ok(F.stemmer.length === 4, 'stemmene mangler'); const rett = new Set(F.stemmer[F.rett] || []);
    if (r) { ok(r[1] === F.velger && F.klarte, 'bare en velger som svarer riktig, stjeler'); ok(r[2] > 0 && r[2] <= 400, 'feil sum'); ok(gi[r[0]] === (rett.has(r[0]) ? gi[r[0]] : -r[2]), 'lederen mister feil sum'); ok(gi[r[1]] >= 500 + r[2], 'velgeren får ikke summen'); }
    for (const [p, g] of Object.entries(gi)) if (!r?.includes(p)) ok(rett.has(p) ? g >= 500 && g <= 1000 : g === 0, 'feil poeng');
    if (nr === 5) ok(!r, 'ingenting å stjele når alle har null');
    const K = l => ({ pids: Object.keys(l), spiller: p => ({ poeng: l[p] }) }); for (const [har, sum] of [[50, 50], [900, 100], [5000, 250], [20000, 400]]) ok(finnTyveri(K({ a: 0, b: har }), 'a')[2] === sum, `av ${har} skal det stjeles ${sum}`);
  },
};
