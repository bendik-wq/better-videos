// Prøver «Vis på TV» og «Høyttaler» i en nettleser med falsk TV og falske høyttalere: node test/send.mjs <adresse> [bildemappe]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/tmp/pw/package.json')('playwright-core');
const [, , adr = 'http://localhost:8787', ut] = process.argv, feil = [], ok = (b, t) => { console.log(b ? 'OK  ' : 'FEIL', t); if (!b) feil.push(t); }, vent = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const lag = async (navn, init) => { const c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage(); p.on('pageerror', e => feil.push(`${navn}: ${e.message}`)); await p.addInitScript(init); return p; };
// Falsk TV: PresentationRequest gir en kobling som bare noterer det som sendes.
const pc = await lag('PC', () => {
  window.PresentationRequest = class { constructor(u) { window.sendtTil = u[0]; } async start() { const k = { state: 'connected', sendt: [], send(x) { this.sendt.push(x); }, terminate() { this.state = 'terminated'; this.onterminate?.(); } }; window.kobling = k; return k; } };
});
await pc.goto(`${adr}/tv?kvalitet=2`); await pc.waitForSelector('.rk'); const kode = (await pc.textContent('.rk')).trim();
await pc.waitForFunction(() => window.verden, null, { timeout: 30e3 }).catch(() => {}); ok(await pc.evaluate(() => document.body.classList.contains('tre')), '3D er på hos verten');
await pc.click('#bSend'); if (ut) await pc.screenshot({ path: `${ut}/send.png` }); await pc.click('.finn'); await vent(500);
const url = await pc.evaluate(() => window.sendtTil); ok(url.includes(`#rom=${kode}&nokkel=`), 'adressen til TV-en har rommet');
ok(await pc.evaluate(() => document.body.classList.contains('sendt') && !document.body.classList.contains('tre')), 'verten blir stille fjernkontroll i 2D'); ok((await pc.textContent('#bLyd')) === 'Lyd av', 'lyden er av hos verten'); if (ut) await pc.screenshot({ path: `${ut}/fjernkontroll.png` });
const tv = await lag('TV', () => { const l = { connections: [] }; Object.defineProperty(navigator, 'presentation', { value: { receiver: { connectionList: Promise.resolve(l) } } }); window.liste = l; });
await tv.goto(url.replace('/tv#', '/tv?kvalitet=2#')); await tv.waitForSelector('.rk'); ok((await tv.textContent('.rk')).trim() === kode, 'TV-en viser samme rom'); ok(!await tv.isVisible('#styr'), 'ingen knapper på TV-en');
const s = new WebSocket(`${adr.replace('http', 'ws')}/api/rom/${kode}/ws?hem=a`); s.onmessage = e => { const m = JSON.parse(e.data); if (!m.meg && !m.feil) s.send(JSON.stringify({ t: 'bli', navn: 'Prøve', fig: 2 })); };
await pc.waitForFunction(() => !document.querySelector('#go').disabled, null, { timeout: 10e3 }); await pc.click('#go'); await tv.waitForSelector('.intro', { timeout: 10e3 }).catch(() => {}); ok(!!await tv.$('.intro'), 'verten starter showet, og TV-en følger med');
// Egne låter i biter gjennom en ekte kobling i samme side
ok(await pc.evaluate(async () => {
  const { sendLaater, mottak } = await import('/send.js'), { alleFiler, taImot } = await import('/egne.js'); const d = crypto.getRandomValues(new Uint8Array(60000)), stor = new Uint8Array(200123); for (let i = 0; i < stor.length; i++) stor[i] = d[i % d.length] ^ (i >> 8);
  taImot({ id: 'x1', tittel: 'Prøvelåt', fil: new Blob([stor], { type: 'audio/mpeg' }) }); const q = alleFiler(), k = { state: 'connected' }, m = {}; k.send = x => m.onmessage({ data: x }); mottak(m); const l = q.splice(0); q.push(...l); const sendes = l[0]; await sendLaater({ state: 'connected', send: x => { if (typeof x === 'string') q.length = 0; k.send(x); if (x instanceof ArrayBuffer && x.byteLength > 48 * 1024) throw Error('for stor bit'); } }, async () => {});
  const f = new Uint8Array(await q[0].fil.arrayBuffer()); return q[0].tittel === 'Prøvelåt' && f.length === stor.length && f.every((v, i) => v === stor[i]) && sendes !== q[0];
}), 'egne låter kommer hele fram'); await pc.evaluate(() => import('/egne.js').then(m => m.alleFiler().splice(0)));
await pc.click('#bSend'); await vent(600); ok(await pc.evaluate(() => !document.body.classList.contains('sendt') && window.kobling.state === 'terminated'), 'verten kan ta showet tilbake'); ok((await pc.textContent('#bLyd')) === 'Lyd på', 'lyden er på igjen');
// Høyttaler, på en egen side uten 3D, så den ikke må vente på to 3D-bilder
await pc.context().close(); await tv.context().close(); const hs = await lag('høyttaler', () => {}); await hs.goto(`${adr}/tv?3d=0`); await hs.waitForSelector('.rk');
await hs.click('#bHoyt'); await vent(400); if (ut) await hs.screenshot({ path: `${ut}/hoyttaler1.png` }); if (await hs.$('.utganger .finn')) { await hs.click('.utganger .finn'); await vent(600); }
const valg = await hs.$$eval('.utganger button', l => l.map(x => x.textContent)); ok(valg.length > 1, `høyttalere i lista: ${valg.join(' | ')}`); await hs.click('.utganger button:last-child'); await vent(500); if (ut) await hs.screenshot({ path: `${ut}/hoyttaler2.png` });
ok(await hs.evaluate(async () => { const { valgtUtgang, lyd } = await import('/lyd.js'); return !!valgtUtgang() && lyd.buss().c.sinkId === valgtUtgang(); }), 'lydmotoren bruker den valgte høyttaleren');
ok(await hs.evaluate(async () => { const { lyd } = await import('/lyd.js'); return lyd.buss().c.state; }) === 'running', 'lydmotoren går');
await b.close(); s.close(); if (feil.length) { console.log('FEIL:\n' + feil.join('\n')); process.exit(1); } console.log('SENDING OK'); process.exit(0);
