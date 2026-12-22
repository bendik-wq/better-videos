// Spiller hele showet med roboter mot en kjørende server: node test/spill.mjs [adresse] [kort|full]
import assert from 'node:assert/strict';
import { QUIZ, FINALE, EMOJI, SANT } from '../src/innhold.js';
const base = process.argv[2] || 'http://localhost:8788', lengde = process.argv[3] || 'full';
const { kode, nokkel } = await (await fetch(base + '/api/rom', { method: 'POST' })).json();
assert.match(kode, /^[A-Z]{4}$/);
const ws = q => new WebSocket(`${base.replace('http', 'ws')}/api/rom/${kode}/ws?${q}`);
const avvist = await new Promise(r => { ws('rolle=tv&nokkel=feil').onclose = e => r(e.code); });
assert.equal(avvist, 4003, 'feil nøkkel skal avvises');
const sett = new Set(); let forrige = '', sistePoeng = null;
const roboter = ['Kari', 'Ola', 'Kari', '<b>Per'].map((navn, i) => {
  const s = ws('hem=robot' + i), r = { s, i, gjort: '' };
  s.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.feil && r.gjort.startsWith('bløff')) return s.send(JSON.stringify({ t: 'svar', v: 'bløff nummer ' + i }));
    if (m.feil || m.bom) return;
    if (!m.meg) return s.send(JSON.stringify({ t: 'bli', navn, fig: i }));
    const k = [m.fase, m.runde, m.q].join();
    if (m.fase === 'spor' || m.fase === 'stem') assert.equal(m.fasit, undefined, 'fasiten lekker');
    if (r.k === k) return; r.k = k;
    const svar = v => s.send(JSON.stringify({ t: 'svar', v }));
    if (m.fase === 'innsats') return svar(3);
    if (m.fase === 'stem') return svar(m.meg.min === 0 ? 1 : 0);
    if (m.fase !== 'spor') return;
    const rad = [...QUIZ, ...FINALE].find(x => x[0] === m.spor.tekst);
    if (m.type === 'slede') { for (let n = 1; n < 6; n++) setTimeout(() => s.send(JSON.stringify({ t: 'tapp', n: n * (i + 1) })), n * 300); }
    else if (rad) svar(i === 3 ? (m.spor.valg.indexOf(rad[1]) + 1) % 4 : m.spor.valg.indexOf(rad[1]));
    else if (m.type === 'sant') svar(SANT.find(x => x[0] === m.spor.tekst)[1] ? 0 : 1);
    else if (m.type === 'flertall') svar(i === 3 ? 1 : 0);
    else if (m.type === 'naermest') svar(1900 + i * 10);
    else if (m.type === 'emoji') { svar('helt feil'); svar(EMOJI.find(x => x[0] === m.spor.tekst)[2].toUpperCase()); }
    else if (m.type === 'bloff') { r.gjort = 'bløff'; svar('bløff nummer ' + i); }
  };
  return r;
});
const tv = ws('rolle=tv&nokkel=' + nokkel);
await new Promise((ferdig, feil) => {
  setTimeout(() => feil(new Error('tidsavbrudd i ' + forrige)), 280e3);
  tv.onmessage = e => {
    const m = JSON.parse(e.data); if (m.tapp) return;
    const k = [m.fase, m.runde, m.q].join(); if (k === forrige) { if (m.fase !== 'lobby') return; }
    else console.log(k, m.type || '', m.spillere.map(p => `${p.navn} ${p.poeng}(${p.pluss})`).join(' | '));
    forrige = k; if (m.type) sett.add(m.type);
    if (m.fase === 'lobby' && m.spillere.length === 4) { assert.deepEqual(m.spillere.map(p => p.navn).sort(), ['<b>Per', 'Kari', 'Kari 2', 'Ola']); tv.send(JSON.stringify({ t: 'start', lengde })); }
    if (['quiz', 'sant', 'flertall', 'emoji'].includes(m.type) && m.fase === 'fasit') {
      const p = Object.fromEntries(m.spillere.map(x => [x.pid, x.pluss]));
      assert.ok(Object.values(p).filter(x => x > 0).length >= 3, 'tre roboter skal få poeng');
    }
    if (m.type === 'slede' && m.fase === 'fasit') assert.deepEqual(m.spillere.map(p => p.pluss).sort((a, b) => a - b), [500, 650, 800, 1000], 'sleden skal gi poeng');
    if (m.type === 'bloff' && m.fase === 'fasit') console.log('sannheten sto på plass', m.fasit.bloffer.findIndex(b => b.sann) + 1, 'av', m.fasit.bloffer.length, JSON.stringify(m.fasit.bloffer.map(b => b.tekst)));
    if (['intro', 'fasit', 'stilling'].includes(m.fase)) setTimeout(() => tv.send(JSON.stringify({ t: 'neste' })), 60);
    if (m.fase === 'slutt') { sistePoeng = m.spillere; ferdig(); }
  };
});
assert.equal(sett.size, lengde === 'full' ? 8 : 6);
assert.ok(sistePoeng.every(p => p.poeng >= 0));
console.log('OK: hele showet spilt,', [...sett].join(', '));
process.exit(0);
