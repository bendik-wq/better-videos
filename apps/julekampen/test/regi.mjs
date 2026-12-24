// Hva spilles når? Går gjennom hele showet på TV-siden og skriver ut musikk, fanfarer og replikker for hver fase: node test/regi.mjs
// Stopper med feil hvis en fase mangler lyd, eller hvis regissøren ber om noe som ikke finnes i lydfilene.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { bygg } from '../bygg.mjs';
process.chdir(new URL('..', import.meta.url).pathname);
const { chromium } = createRequire('/tmp/pw/package.json')('playwright-core'), filer = await bygg(), kart = JSON.parse(readFileSync('lyd/lyd.json')), replikker = JSON.parse(readFileSync('lyd/replikker.json'));
const stikkNavn = Object.keys(kart.samlinger.stikk.klipp || kart.samlinger.stikk.deler || kart.samlinger.stikk);
const logg = `import * as L from '/lyd-ekte.js'; const inn = (h, n) => (globalThis.regi ||= []).push([h, n]); export * from '/lyd-ekte.js';
export const stikk = (n, o) => { inn('stikk', n); return L.stikk(n, o); }, stemme = (n, o) => { inn('stemme', n); L.stemme(n, o); return 3; }, musikk = (n, o) => { inn('musikk', n || 'stille'); return L.musikk(n, o); }, sang = s => { if (s) inn('musikk', s === true ? 'lobby' : s); return L.sang(s); }, tenk = r => { if (r) inn('musikk', 'tenk'); return L.tenk(r); };`;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), feil = []; p.on('pageerror', e => feil.push(e.stack.split('\n').slice(0, 3).join(' | ')));
let ws; await p.routeWebSocket(/ws/, w => { ws = w; w.onMessage(() => {}); });
await p.route('http://jul.test/**', r => { const u = new URL(r.request().url()).pathname, f = u === '/lyd.js' ? { tekst: logg, type: 'text/javascript' } : filer[u === '/lyd-ekte.js' ? '/lyd.js' : u]; return u === '/api/rom' ? r.fulfill({ json: { kode: 'JULE', nokkel: 'x' } }) : f ? r.fulfill({ body: f.b64 ? Buffer.from(f.b64, 'base64') : f.tekst, contentType: f.type }) : r.fulfill({ status: 404 }); });
await p.goto('http://jul.test/tv?3d=0&frys=1'); await p.waitForTimeout(400);
const P = [5200, 7900, 3100, 6400], sp = (f = () => ({})) => ['Ingrid', 'Bestemor', 'Onkel Tor', 'Lars'].map((navn, i) => ({ pid: 'p' + i, navn, fig: i, poeng: P[i], pluss: 0, rekke: 0, på: true, svart: false, ...f(i) }));
let runde = 1; const b0 = () => ({ kode: 'JULE', pause: false, igjen: 14000, varighet: 20000, runde, runder: 9, q: 1, antall: 1, type: 'quiz', navn: 'Julequizen', regel: 'x', pott: 850, spillere: sp(), triks: [] }), spor = { tekst: 'Hva?', valg: ['a', 'b', 'c', 'd'], pott: 200, neste: 400, inne: ['p0', 'p1'] };
const rader = []; async function steg(navn, m, ms = 200) { await p.evaluate(() => { globalThis.regi = []; }); ws.send(JSON.stringify({ ...b0(), ...m })); await p.waitForTimeout(ms); const l = await p.evaluate(() => globalThis.regi); rader.push([navn, l]); return l; }
const har = (l, h, n) => l.some(x => x[0] === h && (!n || x[1].startsWith(n)));
assert.ok(har(await steg('lobby', { fase: 'lobby', leker: [], grupper: [] }), 'musikk', 'lobby'));
{ const l = await steg('apning', { fase: 'apning' }); assert.ok(har(l, 'stikk', 'apning') && har(l, 'stemme', 'velkommen')); }
const ids = ['quiz', 'sant', 'flertall', 'naermest', 'husk', 'bloff', 'snoball', 'lykke', 'lys', 'slede', 'finale', ...readdirSync('leker').filter(d => existsSync(`leker/${d}/server.js`))];
for (const type of ids) { runde++; const l = await steg('intro ' + type, { fase: 'intro', type }, 60); assert.ok(har(l, 'stikk', 'runde') && har(l, 'stemme', 'lek-' + type), 'intro uten fanfare eller replikk: ' + type); }
for (const type of ['quiz', 'sant', 'flertall', 'naermest', 'lykke', 'finale']) { runde++; const l = await steg('spor ' + type, { fase: 'spor', type, spor }, 90); assert.ok(har(l, 'musikk'), 'uten musikk: ' + type); }
runde++; assert.ok(har(await steg('gullspørsmål', { fase: 'spor', spor, gull: true }), 'stikk', 'gull')); runde++; assert.ok(har(await steg('ran', { fase: 'spor', spor, ran: true }), 'stikk', 'ran'));
for (const [navn, pluss, st] of [['rett', i => (i < 2 ? 700 : 0), 'rett'], ['ingen rett', () => 0, 'feil'], ['alle rett', () => 700, 'rett']]) { runde++; await steg('  spor', { fase: 'spor', spor }, 60); const l = await steg('fasit ' + navn, { fase: 'fasit', spor, igjen: 7000, varighet: 10000, fasit: { riktig: 1, stemmer: [[], ['p0'], [], []] }, ekstra: {}, spillere: sp(i => ({ pluss: pluss(i) })) }, 3400); assert.ok(har(l, 'stikk', st), 'fasit: ' + navn); }
runde++; assert.ok(har(await steg('vedd', { fase: 'vedd', vedd: { odds: { p0: 2, p1: 1.5, p2: 4, p3: 3 }, lagt: [] } }), 'musikk', 'vedde'));
runde++; assert.ok(har(await steg('stilling', { fase: 'stilling' }, 1300), 'musikk', 'stilling')); P[0] = 9000; runde++; assert.ok(har(await steg('stilling, ny leder', { fase: 'stilling' }, 1300), 'stemme', 'nyleder'));
runde++; { const l = await steg('innsats', { fase: 'innsats', type: 'finale' }); assert.ok(har(l, 'musikk', 'vedde') && har(l, 'stemme', 'finale-innsats')); }
runde++; { const l = await steg('slutt', { fase: 'slutt', igjen: 0, varighet: 0 }, 900); assert.ok(har(l, 'musikk', 'seier') && har(l, 'stemme', 'vinner')); }
for (const [navn, l] of rader) { console.log(navn.padEnd(20), l.map(x => (x[0] === 'musikk' ? '♪ ' : x[0] === 'stikk' ? '★ ' : '„ ') + x[1]).join('  ')); for (const [h, n] of l) { if (h === 'stemme') assert.ok(replikker[n] || Object.keys(replikker).some(k => k.startsWith(n + '-')), 'ukjent replikk: ' + n); if (h === 'stikk') assert.ok(stikkNavn.some(k => k === n || k.startsWith(n + '-')), 'ukjent fanfare: ' + n); if (h === 'musikk' && !['stille', 'fort', 'tenk'].includes(n)) assert.ok(kart.musikk[n], 'ukjent musikk: ' + n); } }
assert.deepEqual(feil, []); console.log('REGI OK,', rader.length, 'faser'); process.exit(0);
