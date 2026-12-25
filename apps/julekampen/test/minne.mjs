// Rommet skal huske hvilke spørsmål som er brukt, også når listene er endret siden sist: node test/minne.mjs <adresse>
import { QUIZ } from '../src/spm/quiz.js';
import { BANK } from '../src/innhold.js';
import { avtrykk } from '../src/minne.js';
const adr = process.argv[2] || 'http://localhost:8787', sov = ms => new Promise(r => setTimeout(r, ms)), lag = async body => (await fetch(adr + '/api/rom', { method: 'POST', body })).json();
let feil = 0; const si = (ok, t) => { console.log(ok ? 'ok  ' : 'FEIL', t); if (!ok) feil++; };
for (const [b, l] of Object.entries(BANK)) if (l.length > 20 && typeof l[0]?.[0] === 'string') { const a = l.map(r => avtrykk(r[0])); si(new Set(a).size === a.length && a.every(x => x >= 5000 && x < 1e6), `${b}: ${a.length} spørsmål med hvert sitt avtrykk`); }
for (const b of ['', '{', 'null', '[]', '{"quiz":"x"}', '{"__proto__":[1]}', '{"quiz":[1e99,-1,"a"]}', JSON.stringify({ quiz: Array(5000).fill(1) }), 'x'.repeat(1e5)]) { const r = await lag(b); si(r.kode?.length === 4, `tåler ${b.slice(0, 26)}`); }
async function show(brukt) {
  const rom = await lag(JSON.stringify(brukt)), ws = r => new WebSocket(adr.replace('http', 'ws') + `/api/rom/${rom.kode}/ws?` + r), tv = ws(`rolle=tv&nokkel=${rom.nokkel}`), sett = []; let S = null, siste = null;
  tv.onmessage = e => { const m = JSON.parse(e.data); if (!m.fase) return; S = m; if (m.fase === 'spor' && m.type === 'quiz' && sett.at(-1) !== m.spor.tekst) sett.push(m.spor.tekst); if (m.brukt) siste = m.brukt; };
  await new Promise(r => tv.onopen = r); const p = ws('hem=' + 'ab'.repeat(16)); await new Promise(r => p.onopen = r); p.send(JSON.stringify({ t: 'bli', navn: 'Kari', fig: 1 })); await sov(400);
  tv.send(JSON.stringify({ t: 'start', leker: ['quiz'] })); for (let i = 0; i < 60 && S?.fase !== 'slutt'; i++) { await sov(180); tv.send(JSON.stringify({ t: 'neste' })); } tv.close(); p.close(); return { sett, siste };
}
const alle = QUIZ.map(r => r[0]), fem = [5, 90, 200, 380, 446], nyplass = i => i > 371 ? i + 14 : i, gamle = Array.from({ length: 447 }, (_, i) => i);
const [en, to, tre] = await Promise.all([show({}), show({ quiz: gamle.filter(i => !fem.includes(i)) }), show({ quiz: alle.filter((_, i) => !fem.includes(i)).map(avtrykk) })]);
si(en.sett.length === 4 && en.siste?.quiz?.length === 4 && en.sett.every(t => en.siste.quiz.includes(avtrykk(t))), `første show: TV-en får avtrykket av alle ${en.sett.length} spørsmålene`);
const brukt = new Set(gamle.filter(i => !fem.includes(i)).map(i => alle[nyplass(i)])); si(to.sett.length === 4 && to.sett.every(t => !brukt.has(t)), `gammelt minne med plasser blir oversatt (${to.sett.length} nye spørsmål)`);
si(tre.sett.length === 4 && tre.sett.every(t => fem.includes(alle.indexOf(t))), `nytt minne: bare de fem ubrukte kommer (${tre.sett.length})`);
const fire = await show(en.siste); si(fire.sett.length === 4 && fire.sett.every(t => !en.sett.includes(t)) && fire.siste.quiz.length === 8, 'neste kveld: ingen av de samme spørsmålene');
console.log(feil ? feil + ' feil' : 'MINNE OK'); process.exit(feil ? 1 : 0);
