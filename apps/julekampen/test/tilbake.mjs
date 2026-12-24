// Prøver tilbakeknappen mot en server: node test/tilbake.mjs http://localhost:8787 [rom samtidig]
// Går inn i hvert eneste spill og rett ut igjen, og sjekker at lobbyen er ren, at ingenting fra spillet lever videre, og at «en gang til» og «hopp til neste» virker.
const [adr, antallRom = 6] = process.argv.slice(2), feil = [], vent = ms => new Promise(r => setTimeout(r, ms));
const sjekk = (navn, ok, mer = '') => { if (!ok) { feil.push(navn); console.log('FEIL ' + navn, mer); } return ok; };
async function rom(spillere = 4, lag = 0) {
  const { kode, nokkel } = await (await fetch(adr + '/api/rom', { method: 'POST', body: '' })).json(), ws = u => new WebSocket(adr.replace(/^http/, 'ws') + `/api/rom/${kode}/ws?${u}`), R = { kode, S: null, strøm: 0, mob: [] };
  const til = (f, ms = 9000, hva = '') => new Promise((ja, nei) => { const t0 = Date.now(), i = setInterval(() => { if (R.S && f(R.S)) { clearInterval(i); ja(R.S); } else if (Date.now() - t0 > ms) { clearInterval(i); nei(Error(`${kode}: ventet på ${hva || f}, står i ${R.S?.fase} ${R.S?.type}`)); } }, 15); });
  const tv = ws(`rolle=tv&nokkel=${nokkel}`); tv.onmessage = e => { const m = JSON.parse(e.data); if (m.fase) R.S = m; else if (m.lek || m.lys) R.strøm++; };
  for (let i = 0; i < spillere; i++) { const m = ws('hem=tilbake' + kode + i), P = { ws: m, S: null, strøm: 0 }; R.mob.push(P); m.onmessage = e => { const d = JSON.parse(e.data); if (d.fase) { if (d.meg === null) m.send(JSON.stringify({ t: 'bli', navn: 'Spiller ' + (i + 1), fig: i })); P.S = d; } else if (d.lekmeg || d.lysmeg) P.strøm++; }; }
  R.send = o => tv.send(JSON.stringify(o)); R.til = til; R.fase = (f, ms) => til(s => s.fase === f, ms, f); R.lukk = () => { tv.close(); R.mob.forEach(p => p.ws.close()); };
  await til(s => s.fase === 'lobby' && s.spillere.length === spillere, 9000, 'alle i lobbyen'); if (lag) { R.send({ t: 'lag', n: lag }); await til(s => s.lag?.length === lag, 5000, 'lag'); } return R;
}
// Fram til selve spillet, forbi åpning, regler, sidespill og innsats.
async function inn(R, leker) { R.send({ t: 'start', leker }); await R.til(s => s.fase !== 'lobby', 5000, 'start'); return tilSpor(R); }
async function tilSpor(R) { for (let i = 0; i < 6 && R.S.fase !== 'spor'; i++) { const f = R.S.fase; R.send({ t: 'neste' }); await R.til(s => s.fase !== f, 5000, 'videre fra ' + f); } return R.til(s => s.fase === 'spor', 5000, 'spor'); }
async function ut(R, navn) {
  R.send({ t: 'ut', til: 'meny' }); const s = await R.fase('lobby', 4000); await vent(250); const a = [R.strøm, ...R.mob.map(p => p.strøm)].join(); await vent(450);
  sjekk(`${navn}: ingenting fra spillet lever videre`, [R.strøm, ...R.mob.map(p => p.strøm)].join() === a && R.S.fase === 'lobby'); sjekk(`${navn}: lobbyen er ren`, s.spillere.every(p => !p.poeng && !p.pluss && !p.adj) && !s.type && !s.marsvin && !s.pause && !s.frist && s.leker?.length > 10, JSON.stringify(s).slice(0, 300)); sjekk(`${navn}: mobilene er i lobbyen`, R.mob.every(p => p.S.fase === 'lobby' && p.S.meg));
}
const t0 = Date.now(), forste = await rom(), alle = forste.S.leker.map(l => l.id), ko = [...alle]; let gjort = 0;
const arbeider = async R => { for (let id; (id = ko.shift());) { try { const s = await inn(R, [id]); sjekk(`${id}: riktig spill`, s.type === id, s.type); await vent(500); await ut(R, id); gjort++; } catch (e) { feil.push(id); console.log('FEIL ' + id, e.message); if (R.S.fase !== 'lobby') { R.send({ t: 'ut', til: 'meny' }); await R.fase('lobby').catch(() => {}); } } } R.lukk(); };
async function regler() {
  const R = await rom(4), l = ['quiz', 'tikk', 'dyr'].filter(x => alle.includes(x)); await inn(R, l); const n = R.S.runder, type = R.S.type, runde = R.S.runde;
  R.send({ t: 'ut', til: 'igjen' }); let s = await R.fase('intro'); sjekk('en gang til: samme spill fra reglene', s.type === type && s.runde === runde); await tilSpor(R);
  R.send({ t: 'ut', til: 'neste' }); s = await R.fase('stilling'); sjekk('hopp midt i et spill gir stillingen', s.runde === runde); R.send({ t: 'ut', til: 'neste' }); s = await R.fase('intro'); sjekk('hopp fra stillingen gir neste spill', s.runde === runde + 1);
  R.send({ t: 'ut', til: 'neste' }); await R.fase('stilling'); R.send({ t: 'ut', til: 'igjen' }); s = await R.fase('intro'); sjekk('en gang til fra stillingen gir spillet som nettopp var', s.runde === runde + 1);
  R.send({ t: 'pause' }); await R.til(s => s.pause, 4000, 'pause'); await ut(R, 'fra pause'); await inn(R, ['quiz']); R.send({ t: 'ut', til: 'neste' }); s = await R.fase('slutt'); sjekk('hopp fra det siste spillet gir slutten', s.historie && s.spillere.length === 4); await ut(R, 'fra slutten');
  R.send({ t: 'start', lengde: 'kort' }); await R.fase('apning'); await ut(R, 'fra åpningen'); R.send({ t: 'ut', til: 'neste' }); await vent(300); sjekk('i lobbyen gjør knappen ingenting', R.S.fase === 'lobby'); sjekk('minst tre runder i prøven', n >= 3, n); R.lukk();
}
async function paaLag() { const R = await rom(4, 2), f = JSON.stringify(R.S.spillere.map(p => p.lag)); await inn(R, ['quiz']); await ut(R, 'på lag'); sjekk('lagene står når dere går ut', R.S.lag?.length === 2 && JSON.stringify(R.S.spillere.map(p => p.lag)) === f); R.lukk(); }
async function vedd() { const R = await rom(4); R.send({ t: 'start', leker: ['quiz', 'tikk', 'sant', 'dyr', 'krig'] }); await R.fase('apning'); let ok = false; for (let i = 0; i < 14 && !ok; i++) { const f = R.S.fase + R.S.runde; if (R.S.fase === 'vedd') { R.mob[0].ws.send(JSON.stringify({ t: 'vedd', paa: R.S.spillere[1].pid, n: 0 })); await vent(300); ok = true; break; } R.send(R.S.fase === 'spor' ? { t: 'ut', til: 'neste' } : { t: 'neste' }); await R.til(s => s.fase + s.runde !== f, 6000, 'videre'); if (R.S.fase === 'slutt') break; } if (ok) { R.send({ t: 'ut', til: 'neste' }); await R.fase('stilling'); await ut(R, 'etter sidespill'); } else console.log('(ingen sidespill i denne prøven)'); R.lukk(); }
await Promise.all([arbeider(forste), ...Array.from({ length: antallRom - 1 }, () => rom().then(arbeider)), ...[regler, paaLag, vedd].map(f => f().catch(e => { feil.push(f.name); console.log('FEIL ' + f.name, e.message); }))]);
console.log(`${gjort} av ${alle.length} spill prøvd på ${Math.round((Date.now() - t0) / 1000)} s`); console.log(feil.length ? 'FEIL: ' + feil.join(', ') : 'TILBAKE OK'); process.exit(feil.length ? 1 : 0);
