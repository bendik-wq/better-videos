// Spiller et show med fire roboter mot en kjørende server: node test/spill.mjs [adresse] [kort|full|maraton|lek,lek,lek]
// Med TRIKS=1 spiller robotene også trikskort, skraper lodd, vedder og kaster mynt om det de vant.
// Med TVSIDE=<mappe> ser en ekte TV-side i 3D på hele showet, med de samme dataene som i stua. Feil på siden stopper testen, og hver fasit blir til et bilde.
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { BANK } from '../src/innhold.js';
const { quiz: QUIZ, finale: FINALE, sant: SANT } = BANK;
const base = process.argv[2] || 'http://localhost:8788', lengde = process.argv[3] || 'full', valgt = ['kort', 'full', 'maraton'].includes(lengde) ? null : lengde.split(',');
const lekBot = {}; for (const d of readdirSync(new URL('../leker/', import.meta.url))) if (existsSync(new URL(`../leker/${d}/test.js`, import.meta.url))) lekBot[d] = (await import(`../leker/${d}/test.js`)).default;
const { kode, nokkel } = await (await fetch(base + '/api/rom', { method: 'POST' })).json();
assert.match(kode, /^[A-Z]{4}$/);
const ws = q => new WebSocket(`${base.replace('http', 'ws')}/api/rom/${kode}/ws?${q}`);
const avvist = await new Promise(r => { ws('rolle=tv&nokkel=feil').onclose = e => r(e.code); });
assert.equal(avvist, 4003, 'feil nøkkel skal avvises');
const medTriks = process.env.TRIKS === '1', triksSett = {}, pauser = medTriks ? { intro: 700, vedd: 900, fasit: 2100, stilling: 1200 } : { intro: 60, vedd: 60, fasit: 60, stilling: 60 }; let nyesteTriks = 0;
let side = null; const sideFeil = [], TVSIDE = process.env.TVSIDE;
if (TVSIDE) {
  const { createRequire } = await import('node:module'), { mkdirSync } = await import('node:fs'); mkdirSync(TVSIDE, { recursive: true }); let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/tmp/pw/package.json')('playwright-core'); }
  const b = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); side = await b.newPage({ viewport: { width: 640, height: 360 } });
  side.on('pageerror', e => sideFeil.push(`${forrige}: ${e.stack?.split('\n').slice(0, 3).join(' | ') || e.message}`)); side.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|fonts\.g|ERR_|Failed to load|AudioContext/.test(m.text()) && sideFeil.push(`${forrige}: ${m.text().slice(0, 300)}`));
  await side.goto(`${base}/tv?kvalitet=2#rom=${kode}&nokkel=${nokkel}`); await side.waitForFunction(() => window.verden, null, { timeout: 90e3 }); Object.assign(pauser, { intro: 2600, vedd: 1500, fasit: 7000, stilling: 6500 });
}
const sett = new Set(); let forrige = '', sistePoeng = null;
const roboter = ['Kari', 'Ola', 'Kari', '<b>Per'].map((navn, i) => {
  const s = ws('hem=robot' + i), r = { s, i, gjort: '' };
  s.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.lekmeg) { if (m.lekmeg.h) r.hend = m.lekmeg.h; else r.lekmeg = m.lekmeg; return; }
    if (m.feil && r.gjort.startsWith('bløff')) return s.send(JSON.stringify({ t: 'svar', v: 'bløff nummer ' + i }));
    if (m.feil || m.bom || m.lysmeg) return;
    if (!m.meg) return s.send(JSON.stringify({ t: 'bli', navn, fig: i }));
    if (medTriks) { // en pause har ett triks, og samme nøkkel for stillingen og neste intro
      const g = m.meg, send = o => s.send(JSON.stringify(o)), andre = m.spillere.filter(p => p.pid !== g.pid), pk = m.fase + m.runde;
      if (g.lodd && r.lk !== pk) { r.lk = pk; send({ t: 'skrapt' }); }
      if (['stilling', 'intro'].includes(m.fase) && g.kort?.length && !g.brukt && r.pk !== pk) { r.pk = pk; assert.ok(g.kort.length <= 3); send({ t: 'kort', k: g.kort[Math.floor(Math.random() * g.kort.length)], paa: andre[Math.floor(Math.random() * andre.length)].pid }); }
      if (m.fase === 'vedd' && r.vk !== pk) { r.vk = pk; assert.equal(g.innsatser.length, 3); send(i === 2 ? { t: 'vedd', nei: 1 } : { t: 'vedd', paa: andre[0].pid, i: i % 3 }); }
      if (m.fase === 'fasit' && g.doble && r.dk !== pk) { r.dk = pk; setTimeout(() => send({ t: 'dobbel' }), 1300); }
    }
    const k = [m.fase, m.runde, m.q].join();
    if (m.fase === 'spor' || m.fase === 'stem') assert.equal(m.fasit, undefined, 'fasiten lekker');
    if (r.k === k) return; r.k = k;
    if (['stilling', 'slutt'].includes(m.fase)) assert.ok(m.meg.adj?.ord && m.meg.adj.fordi, 'mobilen skal få adjektivet og grunnen');
    const svar = v => s.send(JSON.stringify({ t: 'svar', v }));
    if (m.fase === 'innsats') return svar(3);
    if (m.fase === 'stem') return svar(m.meg.min === 0 ? 1 : 0);
    if (m.fase !== 'spor') return;
    assert.equal(m.monster, undefined, 'mønsteret lekker til mobilen');
    if (m.type === 'lys') { let h = false; r.lys = setInterval(() => { h = i === 3 ? true : tvLys !== 'snudd'; s.send(JSON.stringify({ t: 'hold', v: h })); }, 120); return; }
    clearInterval(r.lys);
    if (lekBot[m.type]) { // robotene fra prøvebenken, men i sanntid og over nettet
      const t0 = Date.now() - (m.varighet - m.igjen), minne = {}; r.lekmeg = r.hend = null; lekTv = null; const nr = r.k;
      const iv = setInterval(() => { if (r.k !== nr) return clearInterval(iv); const h = r.hend; r.hend = null; for (const v of lekBot[m.type].bot({ pid: m.meg.pid, i, m: r.lekmeg || undefined, h, info: m.spor.lek, minne, t: Date.now() - t0, flink: [.95, .7, .5, .2][i], tilfeldig: n => Math.floor(Math.random() * n), pids: m.spor.med, tv: lekTv || undefined }) || []) s.send(JSON.stringify({ t: 'lek', v })); }, 70); return;
    }
    if (m.type === 'husk') return void setTimeout(() => svar(i === 3 ? monster.map(x => (x + 1) % 4) : monster), m.spor.visTid);
    if (m.type === 'snoball') { const ola = m.spillere.find(p => p.navn === 'Ola').pid; return svar(m.meg.pid === ola || m.meg.navn === 'Ola' ? 'dukk' : ola); }
    if (m.type === 'lykke') return svar(i === 3 ? 0 : m.q > i ? 1 : 0);
    const rad = [...QUIZ, ...FINALE].find(x => x[0] === m.spor.tekst);
    if (m.type === 'slede') { for (let n = 1; n < 6; n++) setTimeout(() => s.send(JSON.stringify({ t: 'tapp', n: n * (i + 1) })), n * 300); }
    else if (rad) svar(i === 3 && m.q > 1 ? (m.spor.valg.indexOf(rad[1]) + 1) % 4 : m.spor.valg.indexOf(rad[1]));
    else if (m.type === 'sant') svar(SANT.find(x => x[0] === m.spor.tekst)[1] ? 0 : 1);
    else if (m.type === 'flertall') svar(i === 3 ? 1 : 0);
    else if (m.type === 'naermest') svar(1900 + i * 10);
    else if (m.type === 'bloff') { r.gjort = 'bløff'; svar('bløff nummer ' + i); }
  };
  return r;
});
let lekTv = null, tvLys = 'fri', monster = [], serier = 0, lekRammer = 0;
const tv = ws('rolle=tv&nokkel=' + nokkel);
await new Promise((ferdig, feil) => {
  setTimeout(() => feil(new Error('tidsavbrudd i ' + forrige)), ({ kort: 700e3, full: 1500e3, maraton: 2400e3 }[lengde] || 420e3) * (TVSIDE ? 2.5 : 1));
  tv.onmessage = e => {
    const m = JSON.parse(e.data); if (m.lys) { tvLys = m.lys.s; return; } if (m.lek) { lekTv = m.lek; lekRammer++; return; } if (m.tapp) return; if (m.monster) monster = m.monster;
    for (const e of m.triks || []) if (e.id > nyesteTriks) { nyesteTriks = e.id; triksSett[e.k] = (triksSett[e.k] || 0) + 1; assert.ok(!e.hemmelig, 'vakthunden skal ikke vises på TV-en'); console.log('   triks', JSON.stringify(e)); }
    assert.ok(m.spillere.every(p => p.poeng >= 0 && p.kort === undefined && p.skjold === undefined), 'andres kort skal ikke være synlige');
    const k = [m.fase, m.runde, m.q].join(); if (k === forrige) { if (m.fase !== 'lobby') return; }
    else console.log(k, m.type || '', m.spillere.map(p => `${p.navn} ${p.poeng}(${p.pluss})`).join(' | '));
    forrige = k; if (m.type) sett.add(m.type);
    if (m.fase === 'lobby' && m.spillere.length === 4) { assert.deepEqual(m.spillere.map(p => p.navn).sort(), ['<b>Per', 'Kari', 'Kari 2', 'Ola']); tv.send(JSON.stringify({ t: 'start', ...(valgt ? { leker: valgt } : { lengde }) })); }
    if (['quiz', 'sant', 'flertall'].includes(m.type) && m.fase === 'fasit') {
      const p = Object.fromEntries(m.spillere.map(x => [x.pid, x.pluss]));
      assert.ok(Object.values(p).filter(x => x > 0).length >= 3, 'tre roboter skal få poeng');
    }
    if (lekBot[m.type] && m.fase === 'fasit') { console.log('   lek', m.type, JSON.stringify(m.fasit).slice(0, 160)); assert.ok(['kart', 'delen', 'bilde', 'tema', 'laat', 'kupp', 'premier', 'rakett', 'hjul', 'bank', 'rein', 'tyver', 'baesj'].includes(m.type) || m.spillere.some(p => p.pluss > 0), 'noen skal få poeng i ' + m.type); }
    if (m.ran && m.fase === 'fasit') console.log('   RAN');
    if (m.fase === 'fasit') for (const [p, l] of Object.entries(m.ekstra || {})) for (const e of l) { serier++; console.log('   bonus', m.spillere.find(x => x.pid === p).navn, JSON.stringify(e)); }
    if (!medTriks && m.type === 'husk' && m.fase === 'fasit') { const p = Object.fromEntries(m.spillere.map(x => [x.navn, x.pluss])); assert.ok(p.Ola >= 600 && p['<b>Per'] === 0, 'husk'); }
    if (m.type === 'snoball' && m.fase === 'fasit') assert.equal(m.fasit.kast.length, 3);
    if (m.type === 'lys' && m.fase === 'fasit') { console.log('   lys', JSON.stringify(m.fasit)); assert.ok(m.fasit.rekke.length >= 2, 'de forsiktige skal komme i mål'); assert.ok(!m.fasit.rekke.includes(m.spillere.find(p => p.navn === '<b>Per').pid), 'den som aldri slipper, skal bli tatt'); }
    if (m.type === 'lykke' && m.fase === 'fasit') console.log('   lykke', JSON.stringify(m.fasit));
    if (!medTriks && m.type === 'slede' && m.fase === 'fasit') assert.deepEqual(m.spillere.map(p => p.pluss).sort((a, b) => a - b), [500, 650, 800, 1000], 'sleden skal gi poeng');
    if (m.type === 'bloff' && m.fase === 'fasit') console.log('sannheten sto på plass', m.fasit.bloffer.findIndex(b => b.sann) + 1, 'av', m.fasit.bloffer.length, JSON.stringify(m.fasit.bloffer.map(b => b.tekst)));
    if (side && ['fasit', 'stilling'].includes(m.fase)) setTimeout(() => side.screenshot({ path: `${TVSIDE}/${m.runde}-${m.fase === 'fasit' ? m.type + '-' + m.q : 'stilling'}.jpg`, type: 'jpeg', quality: 80 }).catch(() => {}), 4600);
    if (['stilling', 'slutt'].includes(m.fase)) { const o = m.spillere.map(p => p.adj); assert.ok(o.every(Boolean) && new Set(o).size === o.length, 'alle skal ha hvert sitt adjektiv: ' + o); assert.ok(m.tilnavn.every(([p, f]) => m.spillere.some(q => q.pid === p) && f && !/undefined|NaN|null/.test(f)), 'grunnen til adjektivet'); console.log('   adjektiv', m.spillere.map(p => `${p.adj} ${p.navn}`).join(', '), '| nye:', m.tilnavn.map(([p, f]) => `${m.spillere.find(q => q.pid === p).navn} ${f}`).join('; ')); }
    if (pauser[m.fase]) setTimeout(() => tv.send(JSON.stringify({ t: 'neste' })), pauser[m.fase]);
    if (m.fase === 'slutt') { // historien om kvelden stemmer med poengene som står på tavla
      const h = m.historie; assert.equal(h.logg.length, m.runder + 1, 'én stilling for hver post, pluss starten'); assert.deepEqual(h.logg.at(-1), h.pids.map(p => m.spillere.find(q => q.pid === p).poeng)); console.log('   historie', h.skift.length, 'lederskifter,', JSON.stringify(h.bakfra), JSON.stringify(h.priser)); sistePoeng = m.spillere; ferdig();
    }
  };
});
if (valgt) assert.deepEqual([...sett].filter(t => t !== 'kupp').sort(), valgt.filter(t => t !== 'kupp').sort()); else assert.ok(sett.size >= { kort: 6, full: 10, maraton: 15 }[lengde], 'for få ulike leker');
if (lengde !== 'kort' && !valgt) assert.ok(serier > 0, 'noen skal få bonus');
if (Object.keys(lekBot).some(l => sett.has(l))) assert.ok(lekRammer > 20, 'TV-en skal få bilder fra lekene');
assert.ok(sistePoeng.every(p => p.poeng >= 0));
if (medTriks) { console.log('triks:', JSON.stringify(triksSett)); if (!valgt) assert.ok(triksSett.vedd > 0, 'det skal veddes minst én gang'); assert.ok(Object.keys(triksSett).length >= (valgt?.length === 1 ? 1 : 4), 'flere slags triks skal dukke opp'); } // et show på én runde har ingen pause å spille kort i
if (side) { assert.ok(await side.evaluate(() => !!window.verden), 'TV-siden falt ut av 3D'); assert.deepEqual(sideFeil, [], 'feil på TV-siden'); console.log('TV-siden så hele showet i 3D uten feil'); }
console.log('OK: hele showet spilt,', lekRammer, 'bilder,', [...sett].join(', '));
process.exit(0);
