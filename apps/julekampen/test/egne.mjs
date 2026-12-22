// Vertens egne låter, ekte vei: filer inn på TV-siden, fire roboter, og måling av at musikken faktisk høres. node test/egne.mjs <adresse> <mappe med lydfiler> [bilder] [2d|3d]
import assert from 'node:assert/strict'; import { readdirSync, mkdirSync } from 'node:fs'; import { createRequire } from 'node:module';
const pw = createRequire(import.meta.url)('playwright'), [, , base, mappe, ut = '/tmp/lek-benk/egne', hva = '2d'] = process.argv; mkdirSync(ut, { recursive: true });
const b = await pw.chromium.launch({ env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' }, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), feil = [], sendt = [];
const cx = await b.newContext({ viewport: hva === '3d' ? { width: 960, height: 540 } : { width: 1280, height: 720 } }), tv = await cx.newPage(); tv.on('pageerror', e => feil.push(e.message)); tv.on('request', r => (r.postDataBuffer()?.length || 0) > 200 && feil.push('sender ' + r.method() + ' ' + r.url()));
tv.on('websocket', w => w.on('framesent', f => sendt.push(String(f.payload))));
await tv.goto(`${base}/tv?3d=${hva === '3d' ? '1&kvalitet=0' : 0}`); await tv.waitForSelector('.rk'); const kode = (await tv.textContent('.rk')).trim();
assert.ok(!await tv.$('[data-e=egne]'), 'runden skal være skjult uten låter');
await tv.mouse.move(300, 300); await tv.click('#bEgne'); await tv.setInputFiles('#egneD input[type=file]', readdirSync(mappe).map(f => `${mappe}/${f}`));
await tv.waitForFunction(() => !/Sjekker|Ingen/.test(document.querySelector('.egneord').textContent), null, { timeout: 30000 }); console.log(await tv.textContent('.egneord')); console.log(await tv.$$eval('#egneD li input', l => l.map(x => x.value)));
await tv.screenshot({ path: `${ut}/velger.png` }); await tv.click('#egneD .lukk');
await tv.reload(); await tv.waitForSelector('.rk'); await tv.waitForFunction(() => /\(\d+\)/.test(document.querySelector('#bEgne').textContent)); console.log('etter ny lasting:', await tv.textContent('#bEgne')); // skal overleve
const kode2 = (await tv.textContent('.rk')).trim(), svar = {}, faser = [];
for (let i = 0; i < 4; i++) { const s = new WebSocket(`${base.replace('http', 'ws')}/api/rom/${kode2}/ws?hem=egen${i}`); let k = ''; s.onmessage = e => { const m = JSON.parse(e.data); if (m.lekmeg || m.feil) return; if (!m.meg) return m.fase && s.send(JSON.stringify({ t: 'bli', navn: 'Robot' + i, fig: i })); const n = [m.fase, m.runde, m.q].join(); if (n === k) return; k = n; if (!i) faser.push(n); if (m.fase === 'spor' && m.type === 'egne') { if (!i) svar[m.q] = m.spor.lek; setTimeout(() => s.send(JSON.stringify({ t: 'lek', v: { s: i } })), 9000 + i * 1500); } }; }
await tv.waitForFunction(() => document.querySelectorAll('#gjeng button').length >= 4); await tv.waitForTimeout(800); await tv.click('[data-l=egen]'); await tv.click('[data-e=egne]'); await tv.click('#go');
const maal = () => tv.evaluate(() => { const n = globalThis.jkNivaa?.(); return n && { lav: +(n.slice(0, 5).reduce((a, x) => a + x, 0) / 5).toFixed(2), hoy: +(n.slice(9).reduce((a, x) => a + x, 0) / 7).toFixed(2) }; });
await tv.waitForFunction(() => globalThis.jkNivaa?.(), null, { timeout: 60000, polling: 200 }); const m = [];
await tv.waitForTimeout(1500); m.push(await maal()); await tv.waitForTimeout(6500); m.push(await maal()); await tv.screenshot({ path: `${ut}/spor.png` });
await tv.keyboard.press('p'); await tv.waitForFunction(() => { const n = globalThis.jkNivaa?.(); return n && n[0] < .1; }, null, { timeout: 8000, polling: 200 }).catch(() => {}); m.push(['pause', await maal()]); await tv.keyboard.press('p'); await tv.waitForTimeout(hva === '3d' ? 2000 : 700); m.push(['videre', await maal()]);
await tv.waitForFunction(() => document.querySelector('.kvvalg .rett,.kvvalg .riktig'), null, { timeout: 40000, polling: 200 }).catch(() => {}); await tv.waitForTimeout(3500); m.push(['fasit', await maal()]); await tv.screenshot({ path: `${ut}/fasit.png` });
console.log(JSON.stringify(m), Object.values(svar).map(s => s.valg)); console.log(faser.join(' | '));
assert.ok(Math.max(m[1].hoy, m[4][1].hoy) > m[0].hoy + .05, 'lyden skal åpne seg'); assert.ok(m[2][1].lav < .15, 'skal være stille i pause'); assert.ok(m[3][1].lav > .2, 'skal fortsette etter pause'); assert.ok(m[4][1]?.lav > .2, 'skal spille i fasiten');
assert.ok(Object.values(svar).every(s => s.valg.length === 4 && !s.rett && !s.id), 'svaret lekker'); assert.ok(sendt.every(f => f.length < 4000), 'lyd skal aldri sendes'); assert.deepEqual(feil, []);
console.log('OK'); await b.close(); process.exit(0);
