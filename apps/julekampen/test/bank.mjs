// Sjekker formen på alle spørsmålene: node test/bank.mjs. Fakta må sjekkes av folk (eller hjelpere) før de legges inn.
import { BANK } from '../src/innhold.js';
import { EMNER, VRI } from '../src/spm/quiz.js';
import { BANK as TEMA } from '../leker/tema/sporsmal.js';
const feil = [], N = t => String(t).toLowerCase().replace(/[^a-zæøå0-9\p{Extended_Pictographic}]+/gu, ' ').trim(), alle = new Map(), si = (b, q, x) => feil.push(`${b}: ${String(q).slice(0, 80)}: ${x}`);
const tekst = (b, q, maks) => { const n = N(q); if (alle.has(n)) si(b, q, 'finnes også i ' + alle.get(n)); alle.set(n, b); if (q.length > maks) si(b, q, `for lang (${q.length} av ${maks})`); if (/\s{2}|^\s|\s$|\|/.test(q)) si(b, q, 'rare mellomrom eller skilletegn'); if (/["“”]/.test(q)) si(b, q, 'bruk «» som anførselstegn'); };
const svar = (b, q, v, maks) => { if (v.length !== 4 || new Set(v.map(x => x.toLowerCase())).size !== 4) si(b, q, 'trenger fire ulike svar'); for (const x of v) if (!x || x.length > maks) si(b, q, `svaret «${x}» er tomt eller for langt`); };
const fordi = (b, q, f, maks) => { if (f !== undefined && (!f || f.length > maks)) si(b, q, `forklaringen er tom eller for lang (${f?.length} av ${maks})`); };
for (const r of BANK.quiz) { tekst('quiz', r[0], 80); svar('quiz', r[0], r.slice(1, 5), 29); fordi('quiz', r[0], r[5], 70); if (r.length !== 7 || !EMNER.includes(r[6])) si('quiz', r[0], 'feil antall felt'); if (r[6] === 'rebus' ? !/\? (?:\p{Extended_Pictographic}[\uFE0F\u200D]*){2,6}$/u.test(r[0]) : !/[?…]$/.test(r[0])) si('quiz', r[0], r[6] === 'rebus' ? 'en rebus slutter med ?, mellomrom og to til seks tegn' : 'skal slutte med ?'); }
for (const e of VRI) { const n = BANK.quiz.filter(r => r[6] === e).length; if (n < 14) feil.push(`quiz: slaget «${e}» har bare ${n} spørsmål`); }
for (const r of BANK.finale) { tekst('finale', r[0], 80); svar('finale', r[0], r.slice(1, 5), 32); fordi('finale', r[0], r[5], 70); }
for (const r of BANK.sant) { tekst('sant', r[0], 90); if (typeof r[1] !== 'boolean') si('sant', r[0], 'mangler sant eller tull'); fordi('sant', r[0], r[2], 90); }
for (const r of BANK.naermest) { tekst('naermest', r[0], 95); if (!Number.isInteger(r[1]) || r[1] < 0 || r[1] > 1e9 || typeof r[2] !== 'string') si('naermest', r[0], 'svaret må være et helt tall og ha en enhet'); }
for (const r of BANK.flertall) { tekst('flertall', r[0], 80); svar('flertall', r[0], r.slice(1), 40); }
for (const [t, s, n, h] of BANK.bloff) { tekst('bloff', t, 110); if (!t.includes('____')) si('bloff', t, 'mangler ____'); if (!s || s.length > 28) si('bloff', t, 'sannheten er for lang'); if (h.length < 4) si('bloff', t, 'trenger fire bløffer'); for (const x of h) if (N(x) === N(s) || n.some(y => N(y) === N(x))) si('bloff', t, `bløffen «${x}» er for nær sannheten`); }
for (const q of TEMA) { tekst('tema', q.tekst + (q.b ? ` [${q.b}]` : ''), 110); svar('tema', q.tekst, q.valg, 32); fordi('tema', q.tekst, q.fordi, 80); }
const antall = { ...Object.fromEntries(['quiz', 'sant', 'naermest', 'flertall', 'bloff', 'finale'].map(k => [k, BANK[k].length])), tema: TEMA.length }, lengst = Math.round(BANK.quiz.filter(r => r[1].length > Math.max(...r.slice(2, 5).map(x => x.length))).length / BANK.quiz.length * 100);
console.log(antall, `· riktig svar er lengst i ${lengst} % av quizen`); if (lengst > 38) feil.push('riktig svar røper seg for ofte ved å være lengst'); feil.forEach(f => console.log('FEIL', f)); console.log(feil.length ? feil.length + ' feil' : 'BANK OK'); process.exit(feil.length ? 1 : 0);
