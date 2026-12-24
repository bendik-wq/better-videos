// Spiller én lek med ekte berøring på en ekte mobilside, mot en kjørende server. Fire roboter er med.
//   node test/finger.mjs <adresse> <lek> [mappe for bilder] [2d|3d]   (B, H: skjermen · TREGT: forsinkelse i ms hver vei · TID, BOTS)
import assert from 'node:assert/strict'; import { mkdirSync } from 'node:fs'; import { createRequire } from 'node:module';
const krev = createRequire(import.meta.url); let pw; try { pw = krev('playwright'); } catch { pw = createRequire('/tmp/pw/package.json')('playwright-core'); }
const [, , base, lek, ut = '/tmp/lek-benk/finger', hva = '2d'] = process.argv; mkdirSync(ut, { recursive: true });
const bot = (await import(`../leker/${lek}/test.js`)).default.bot;
const b = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const feil = [], sendt = []; let sted = '';
const tv = await (await b.newContext({ viewport: hva === '3d' ? { width: 960, height: 540 } : { width: 1280, height: 720 } })).newPage();
const mc = await b.newContext({ viewport: { width: +process.env.B || 390, height: +process.env.H || 700 }, hasTouch: true, isMobile: true }), mob = await mc.newPage();
for (const [n, p] of [['tv', tv], ['mobil', mob]]) { p.on('pageerror', e => feil.push(n + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/favicon/.test(m.text()) && feil.push(n + ': ' + m.text())); }
if (process.env.TREGT) await mob.routeWebSocket(/\/ws/, ws => { const s = ws.connectToServer(), T = +process.env.TREGT; ws.onMessage(m => { try { const o = JSON.parse(m); if (o.t === 'lek') sendt.push(o.v); } catch {} setTimeout(() => s.send(m), T); }); s.onMessage(m => setTimeout(() => ws.send(m), T)); }); // TREGT=700: så mange millisekunder hver vei, som på et dårlig mobilnett
mob.on('websocket', w => w.on('framesent', f => { try { const m = JSON.parse(f.payload); if (m.t === 'lek') sendt.push(m.v); } catch {} }));
await tv.addInitScript(() => { const W = WebSocket; window.WebSocket = class extends W { constructor(...a) { super(...a); window.tvws = this; } }; });
await tv.goto(base + '/tv' + (hva === '3d' ? '?3d=1' : '?3d=0')); await tv.waitForSelector('.rk'); const kode = (await tv.textContent('.rk')).trim();
await mob.goto(`${base}/?k=${kode}`); await mob.fill('#navn', 'Ingrid'); await mob.tap('#bli .knapp'); await mob.waitForSelector('.midt');
for (let i = 0; i < (+process.env.BOTS || 4); i++) {
  const s = new WebSocket(`${base.replace('http', 'ws')}/api/rom/${kode}/ws?hem=robot${i}`), r = {};
  s.onmessage = e => { const m = JSON.parse(e.data); if (m.lekmeg) { if (m.lekmeg.h) r.h = m.lekmeg.h; else r.m = m.lekmeg; return; } if (m.feil || m.bom || m.lysmeg) return; if (!m.meg) return s.send(JSON.stringify({ t: 'bli', navn: ['Bestemor', 'Lars', 'Fatima', 'Emil'][i], fig: i + 1 }));
    const k = [m.fase, m.runde, m.q].join(); if (k === r.k) return; r.k = k; clearInterval(r.iv); if (m.fase !== 'spor' || m.type !== lek) return; const t0 = Date.now() - (m.varighet - m.igjen), minne = {}; r.m = r.h = null;
    r.iv = setInterval(() => { const h = r.h; r.h = null; for (const v of bot({ pid: m.meg.pid, i, m: r.m || undefined, h, info: m.spor.lek, minne, t: Date.now() - t0, flink: [.9, .7, .5, .3][i], tilfeldig: n => Math.floor(Math.random() * n), pids: m.spor.med, tv: undefined }) || []) s.send(JSON.stringify({ t: 'lek', v })); }, 80); };
}
await tv.waitForFunction(() => document.querySelectorAll('#gjeng button').length > (+document.body.dataset.x || 0)); await tv.waitForTimeout(1200); if (['kupp', 'premier'].includes(lek)) await tv.evaluate(l => window.tvws.send(JSON.stringify({ t: 'start', leker: l })), [lek]); // skjulte leker står ikke i menyen
else { await tv.click('[data-l=egen]'); await tv.click(`[data-e=${lek}]`); await tv.click('#go'); }
// Fingeren: ekte berøringspunkter gjennom nettleserens egen inndata, så både treffsjekk og fangst av pekeren prøves.
const cdp = await mc.newCDPSession(mob), vent = ms => new Promise(r => setTimeout(r, ms)), P = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 9, radiusY: 9 }] });
const ned = (x, y) => P('touchStart', x, y), til = (x, y) => P('touchMove', x, y), opp = () => P('touchEnd');
const boks = async (s, i = 0) => { const el = (await mob.$$(s))[i]; const r = el && await el.boundingBox(); return r && { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, x0: r.x, y0: r.y }; };
const dra = async (a, c, n = 8, ms = 25) => { await ned(...a); for (let i = 1; i <= n; i++) { await til(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n); await vent(ms); } };
const trykk = async (s, i = 0) => { const q = await boks(s, i); if (!q) return; await ned(q.x, q.y); await vent(40); await opp(); };
let n = 0; const minne = {};
const styre = async () => { const q = await boks('.flate'); if (!q) return; const a = n++ * 1.3; await dra([q.x, q.y], [q.x + Math.cos(a) * 60, q.y + Math.sin(a) * 60], 4); await vent(500); await opp(); };
const GEST = {
  drink: async () => { // bland, is, glass, pynt og rist, server, og drypp noe i et annet glass
    if (await mob.$('.ark:not([hidden]) .arkvalg button')) { await trykk('.ark:not([hidden]) .arkvalg button', n++ % 3); return vent(350); }
    if (await mob.$('.melding:not([hidden]) [data-a=drypp]') && !minne.drypp) { minne.drypp = 1; await trykk('.melding:not([hidden]) [data-a=drypp]'); return vent(500); }
    if (await mob.$('.melding:not([hidden])')) { if (!minne.sett) { minne.sett = 1; await mob.screenshot({ path: `${ut}/m-drink-servert.png` }); } return vent(400); }
    if (!await mob.$('.hylle button')) return vent(200);
    const i = n++ % 13; if (i < 5) await trykk('.hylle button', (i * 5 + 1) % 16); else if (i === 5) await trykk('[data-a=is]'); else if (i === 6) await trykk('[data-a=glass]'); else if (i === 8) await trykk('[data-a=pynt]');
    else if (i === 10) { await trykk('[data-a=rist]'); await vent(300); const q = await boks('.flate'); if (q) { for (let j = 0; j < 4; j++) { await dra([q.x, q.y - 40], [q.x, q.y + 40], 4, 15); await opp(); } } } else if (i === 11) await mob.screenshot({ path: `${ut}/m-drink-benk.png` }); else if (i === 12) { await trykk('[data-a=server]'); await vent(600); assert.ok(await mob.$('.melding:not([hidden])'), 'drinken ble ikke servert'); }
    await vent(260);
  },
  utstilling: async () => { // adopter, stell med alle fire redskapene, kast gjørme, pynt, og hjerte eller tomat
    if (await mob.$('.dyrkort button')) { await trykk('.dyrkort button', n++ % 8); return vent(600); }
    if (await mob.$('.velg button[data-p]')) { await mob.screenshot({ path: `${ut}/m-utst-gjorme.png` }); await trykk('.velg button[data-p]', n++ % 3); return vent(400); }
    if (await mob.$('.verk button') && await mob.$('.flate canvas')) { const i = n++; if (i % 9 === 4 && await mob.$('.gj:not([disabled])')) { await trykk('.gj'); return vent(400); } await trykk('.verk button', i % 4); const q = await boks('.flate'); if (!q) return; for (let j = 0; j < 3; j++) { await dra([q.x - q.w * .3, q.y - 50 + j * 50], [q.x + q.w * .3, q.y - 30 + j * 50], 7, 16); await opp(); } if (i < 6) await mob.screenshot({ path: `${ut}/m-utst-stell${i % 4}.png` }); return vent(120); }
    if (await mob.$('.pynt button')) { await trykk('.pynt button', n++ % 9); await mob.screenshot({ path: `${ut}/m-utst-pynt.png` }); return vent(900); }
    if (await mob.$('.kast button:not([disabled])')) { await trykk('.kast button:not([disabled])', n++ % 2); await mob.screenshot({ path: `${ut}/m-utst-kast.png` }); return vent(900); }
    if (await mob.$('.pos button')) { await trykk('.pos button', n++ % 3); return vent(600); }
    await vent(250);
  },
  tog: async () => { // lokfører, vei, og tiss på ei bru én gang
    if (await mob.$('.dyrkort button')) { await trykk('.dyrkort button', n++ % 8); return vent(600); }
    if (!await mob.$('.veier button')) return vent(250); const i = n++;
    if (i % 5 === 3 && await mob.$('.tisse:not([disabled])')) { await trykk('.tisse'); await vent(250); await mob.screenshot({ path: `${ut}/m-tog-sikt.png` }); await trykk('.veier button', 2); return vent(400); }
    await trykk('.veier button', i % 4); await mob.screenshot({ path: `${ut}/m-tog-vei.png` }); await vent(1100);
  },
  adjektiv: async () => { // skriv ord, be om et ord, bla, le og stem
    if (await mob.$('form input')) { if (n++ % 3 === 1) { await trykk('.gi'); await vent(300); await trykk('form button'); } else { await trykk('form input'); await mob.keyboard.type(['klissete', 'Stort', 'nissete', 'bæsjebrun'][n % 4], { delay: 12 }); if (n < 4) await mob.screenshot({ path: `${ut}/m-adj-skriv.png` }); if (n % 2) await mob.keyboard.press('Enter'); else await trykk('form button'); } return vent(600); }
    if (await mob.$('.neste:not([disabled])')) { await trykk('.neste'); return vent(500); }
    if (await mob.$('.latter button')) { await trykk('.latter button', n++ % 3); return vent(1000); }
    if (await mob.$('.akort button')) { await trykk('.akort button', n++ % 3); await mob.screenshot({ path: `${ut}/m-adj-stem.png` }); return vent(900); }
    await vent(250);
  },
  dyr: async () => { // adopter, og så handling og offer. Mobilen skal si «Klar» hver gang
    if (await mob.$('.d0:not([hidden]) .dyrkort button')) { const i = [0, 5, 2][n++ % 3]; await trykk('.dyrkort button', i); await vent(500); if (n < 3) await mob.screenshot({ path: `${ut}/m-dyr-adopter.png` }); return vent(500); }
    if (await mob.$('.d1:not([hidden]) .tre')) { const i = n++; await trykk('.tre button', i % 3); await vent(120); if (i % 3 < 2) await trykk('.maal button', i % 4); await vent(250); if (await mob.$('.d1:not([hidden])')) { assert.ok(await mob.$('.forkl.klar'), 'mobilen sier ikke fra at valget er klart'); await mob.screenshot({ path: `${ut}/m-dyr-valg${i % 3}.png` }); } return vent(900); }
    await vent(300);
  },
  isflak: async () => { await styre(); const k = (await mob.$$('.lek button')).length || (await mob.$$('#app button')).length; if (k) await trykk((await mob.$('.lek button')) ? '.lek button' : '#app button'); },
  regn: styre,
  auksjon: async () => { const q = await boks('.by'); if (!q) return; await ned(q.x, q.y); await vent(9500); await opp(); await vent(900); await trykk('.ropene button', n++ % 3); await vent(1500); },
  kanon: async () => { const q = await boks('.felt'); if (!q) return; await dra([q.x, q.y0 + q.h * .45], [q.x + (n++ % 3 - 1) * 18, q.y0 + q.h * .45 + 110]); await opp(); await vent(2500); },
  rampe: async () => {
    if (await mob.$('.kort.svaer') && !minne.sett) { const q = await boks('.kort'); await ned(q.x, q.y); await vent(700); assert.ok(await mob.$('.kort.vis'), 'kortet skal vise rollen'); await mob.screenshot({ path: `${ut}/m-rampe-rolle.png` }); await opp(); await vent(150); assert.ok(!await mob.$('.kort.vis'), 'kortet skal skjules når fingeren slippes'); minne.sett = 1; return; }
    if (await mob.$('.valg[data-v]')) { await trykk('.valg[data-v]', n++ % 2); await vent(500); minne.pakket = !!(await mob.$('.pakket')); assert.ok(minne.pakket || !await mob.$('.valg[data-v]'), 'valget angret seg selv'); await mob.screenshot({ path: `${ut}/m-rampe-pakket.png` }); return vent(600); }
    if (await mob.$('.nett button:not(.valgt)')) { await trykk('.nett button', n++ % 3); return vent(1600); }
    if (await mob.$('.gisp')) { await trykk('.gisp'); return vent(1000); }
    await vent(250);
  },
  finn: async () => { const i = (n++ * 7 + 3) % 40; await trykk('.rutenett button', i); await vent(150); n % 2 ? await trykk('.gjett') : await trykk('.rutenett button', i); await vent(3300); },
  tegn: async () => {
    if (await mob.$('.valg button')) { await trykk('.valg button', 1); return vent(400); }
    if (process.env.TEGNER && !sendt.some(v => v.d) && await mob.$('form input, .midt .figur')) { await tv.keyboard.press(' '); return vent(1300); } // bla til mobilen selv er tegner
    if (await mob.$('form input')) { await trykk('form input'); await mob.keyboard.type(['snømann', 'reinsdyr', 'Et juletre', 'pepperkake'][n++ % 4], { delay: 12 }); if (n % 2) await mob.keyboard.press('Enter'); else await trykk('form button'); return vent(700); }
    if (await mob.$('.jubel')) { await trykk('.jubel'); return vent(900); }
    const q = await boks('.flate canvas') || await boks('.flate'); if (!q) return vent(150);
    if (n === 3) await trykk('.angre'); if (n === 5) await trykk('[data-f]', 2); if (n === 6) await trykk('[data-b]', 1);
    const a = n++ * .9, R = Math.min(q.w, q.h) * .35; await ned(q.x + R, q.y); for (let i = 1; i <= 14; i++) { await til(q.x + Math.cos(i / 14 * 6.3 + a) * R * (1 - i / 30), q.y + Math.sin(i / 14 * 6.3 + a) * R * (1 - i / 30)); await vent(16); } await opp(); await vent(350);
  },
  tikk: async () => {
    if (await mob.$('.vift button:not(.vekk)')) { await trykk('.vift button:not(.vekk)'); return vent(150); }
    if (await mob.$('.til button')) { await trykk('.til button'); return vent(300); }
    if (await mob.$('.kil button:not([disabled])')) { await trykk('.kil button:not([disabled])'); return vent(500); }
    const d = await boks('.dra'); if (d) { const r = await mob.$eval('.dra .pil', e => parseInt(e.style.getPropertyValue('--r')) * Math.PI / 180); await dra([d.x, d.y], [d.x + Math.sin(r) * 110, d.y - Math.cos(r) * 110], 4, 15); await opp(); return vent(350); }
    if (await mob.$('.ruter button:not(.vekk)')) { await trykk('.ruter button:not(.vekk)'); return vent(90); }
    if (await mob.$('.fire button')) { const i = await mob.evaluate(() => { const f = document.querySelector('.fasong').style.getPropertyValue('--f'); return [...document.querySelectorAll('.fire button')].findIndex(b => b.style.getPropertyValue('--f') === f); }), q = await boks('.fire button', i); if (q) { await ned(q.x, q.y); await vent(850); await opp(); } return vent(200); }
    await vent(120);
  },
  kviss: async () => { if (n === 1 && await mob.$('.hjelp:not([disabled])')) { n++; await trykk('.hjelp'); return vent(500); } const v = await mob.$$('.lek [data-s]:not([disabled]):not(.vekk)'); if (v.length) { const q = await v[n++ % v.length].boundingBox(); await ned(q.x + q.width / 2, q.y + q.height / 2); await vent(40); await opp(); } await vent(700); },
  tema: async () => { if (await mob.$('.lek [data-v]')) { await trykk('.lek [data-v]', n++ % 2); return vent(700); } await GEST.kviss(); },
  kart: async () => { const q = await boks('.flate'); if (!q) return GEST.kviss(); if (await mob.$('.las[disabled]') && minne.satt) return vent(400); minne.satt = 1; await ned(q.x, q.y); await vent(40); await opp(); await vent(700); await dra([q.x + 60, q.y - 60], [q.x + 20, q.y - 20], 5); await opp(); await vent(400); await mob.screenshot({ path: `${ut}/m-kart-naal.png` }); await trykk('.las'); await vent(600); },
  kupp: async () => { if (await mob.$('.lek button:not([disabled])')) await trykk('.lek button:not([disabled])', n++ % 3); await vent(600); },
  skrot: async () => { // verkstedet: dra, trykk, flytt, teip, ta av, grav, stjel og trykk i lufta. Hvert grep skal synes på skjermen
    const G = minne.G ||= {}, ant = () => mob.$$eval('.sknett .skplass[data-nr]', l => l.length), bilde = async navn => { await mob.screenshot({ path: `${ut}/m-${lek}-${navn}.png` }); }, tekst = async () => (await mob.textContent('.sktips')) || '';
    const maa = async (navn, f) => { for (let i = 0; i < 12 + (process.env.TREGT || 0) / 30; i++) { if (await f()) { if (!G[navn]) { G[navn] = 1; await bilde(navn); } return true; } if (navn !== 'knappen' && !await mob.$('.sknett')) return false; /* runden gikk videre */ await vent(80); } if (!G[navn]) minne.svikt = [...(minne.svikt || []), `${navn}: ${await tekst()}`]; return false; };
    if (await mob.$('.skran:not([hidden])')) {
      if (await mob.$('.skliste button')) { await trykk('.skliste button', 0); return vent(250); } const del = await mob.$$('.skoffer .skplass[data-nr]'); if (/Din tur om/.test(await mob.textContent('.skran p'))) return vent(300);
      if (del.length) { const i = n++ % del.length, q = await del[i].boundingBox(); if (!q) return; await ned(q.x + q.width / 2, q.y + q.height / 2); await vent(40); await opp(); await vent(200); if (sendt.some(v => v.k)) { G.stjalet = 1; await bilde('stjalet'); } return; } await trykk('.skhopp'); return vent(200);
    }
    const t = await mob.$('.skturbo'); if (t) { if (await mob.$('.skturbo:not([disabled])')) { await trykk('.skturbo'); await maa('knappen', () => mob.$('.skturbo.trykt')); } return vent(120); }
    const nett = await boks('.sknett'); if (!nett) return vent(150); const f = await ant(), haug = (await mob.$$('.skhaug button')).length, H = async i => { const q = await boks('.skhaug button', i); return q && [q.x, q.y]; }, N = async i => { const q = await boks('.sknett .skplass[data-nr]', i); return q && [q.x, q.y]; };
    if (!G.dratt && haug) { const q = await H(0); if (!q) return; await dra(q, [nett.x, nett.y0 + nett.h * .3 + 34], 10); await bilde('drar'); await opp(); return void await maa('dratt', async () => await ant() > f); }
    if (!G.trykket && haug) { const q = await H(1); if (!q) return; await ned(...q); await vent(40); await opp(); return void await maa('trykket', async () => await ant() > f); }
    if (!G.flyttet && f) { const q = await N(0); if (!q) return; const foer = JSON.stringify(q); await dra(q, [nett.x0 + nett.w * .2, nett.y0 + nett.h * .75 + 34], 10); await opp(); await maa('flyttet', async () => JSON.stringify(await N(await ant() - 1)) !== foer); G.flyttet = 1; return; }
    if (!G.teipet && f) { await trykk('.skrull'); await vent(120); const q = await N(0); if (!q) return; await ned(...q); await vent(40); await opp(); return void await maa('teipet', () => mob.$('.sknett .skteip')); }
    if (!G.gravd && await mob.$('.skgrav:not([disabled])')) { const foer = await mob.textContent('.skgrav'); await trykk('.skgrav'); await maa('gravd', async () => await mob.textContent('.skgrav') !== foer); G.gravd = 1; return vent(900); }
    if (!G.fjernet && f > 1) { const q = await N(f - 1); if (!q) return; await ned(...q); await vent(40); await opp(); return void await maa('fjernet', async () => await ant() < f); }
    if (f < 7 && haug && (minne.legg = (minne.legg || 0) + 1) < 14) { const q = await H(n++ % haug); if (!q) return; await ned(...q); await vent(40); await opp(); return vent(350); }
    if (!await mob.$('.skklar.paa')) { await trykk('.skklar'); await maa('klar', () => mob.$('.skklar.paa')); } await vent(400);
  },
  borg: async () => { // bygg med fingeren, få hjelp, bli ferdig, sikt og skyt, og reparer én gang
    if (await mob.$('.hylle:not([hidden])')) {
      const i = n++, f = await boks('.felt'), h = await boks('.hylle button', [2, 0, 2, 1][i % 4]); if (!f || !h) return vent(200);
      if (i < 4) { await dra([h.x, h.y], [f.x + [-34, 0, 34, 0][i], f.y0 + f.h * .74], 10, 18); if (i === 1) await mob.screenshot({ path: `${ut}/m-borg-drar.png` }); await opp(); return vent(250); }
      if (i === 4) { await mob.screenshot({ path: `${ut}/m-borg-egen.png` }); await trykk('.meg'); await vent(500); await mob.screenshot({ path: `${ut}/m-borg-bygd.png` }); assert.match(await mob.textContent('.sagt'), /støtt/, 'den ferdige borgen skal stå støtt'); return; }
      if (i === 5) await trykk('.ferdig'); return vent(400);
    }
    if (!minne.rep && await mob.$('.reparer:not([hidden])')) { minne.rep = 1; await mob.screenshot({ path: `${ut}/m-borg-reparer.png` }); await trykk('.reparer'); return vent(500); }
    if (/Dra bakover|Slipp/.test(await mob.textContent('.sagt').catch(() => '') || '')) { const f = await boks('.felt'), i = n++; await dra([f.x + 60, f.y + 30], [f.x - 50 - i % 3 * 12, f.y + 70 + i % 3 * 14], 9, 25); await mob.screenshot({ path: `${ut}/m-borg-sikt.png` }); await opp(); await vent(900); return void await mob.screenshot({ path: `${ut}/m-borg-skudd.png` }); }
    await vent(250);
  },
  hundre: async () => { // skriv svar med tastaturet, bruk nissehjelp, bråk under tyveriet
    if (await mob.$('.hteppe:not([hidden]) .hbu')) { await trykk('.hbu'); if (!minne.brak) { minne.brak = 1; await mob.screenshot({ path: `${ut}/m-hundre-brak.png` }); } return vent(700); }
    if (await mob.$('.hteppe:not([hidden]) h2')) return vent(300);
    if (!await mob.$('form input')) return vent(200); const i = n++, sp = (await mob.textContent('.hsp')) || '', { SPM } = await import('../leker/hundre/bank.js'), q = SPM.find(x => x.s === sp);
    if (i % 3 === 2 && await mob.$('.hfo:not(.laast) button') && !await mob.$('.lek.tomt, .tomt')) { const foer = sendt.length; await trykk('.hfo button', i % 4); await vent(250); if (sendt.length > foer) { minne.hjelp = 1; await mob.screenshot({ path: `${ut}/m-hundre-hjelp.png` }); } return vent(500); }
    const svar = q ? i % 4 === 3 ? 'elefant' : q.svar[i % 6].x.replace(/[«»!]/g, '').toLowerCase() : 'nisse'; await trykk('form input'); await mob.keyboard.type(svar, { delay: 10 }); if (i % 2) await mob.keyboard.press('Enter'); else await trykk('form button'); await vent(350);
    const s = (await mob.textContent('.hsvar').catch(() => '')) || ''; if (/poeng til laget/.test(s)) minne.rett = 1; else if (/niss|Null|alt funnet/.test(s)) minne.svar = 1; if (i < 4) await mob.screenshot({ path: `${ut}/m-hundre-skriv${i}.png` }); await vent(700);
  },
  oppuss: async () => { // riv, kjøp i alle fanene, loppekassa, krangel, klapp og stem
    if (await mob.$('.klapp:not([hidden])')) { await trykk('.klapp'); return vent(600); }
    if (await mob.$('.rom[style] button[data-p]') || await mob.$('.lek .rom > button[data-p]')) { await trykk('.rom button[data-p]', n++ % 3); await mob.screenshot({ path: `${ut}/m-oppuss-stem.png` }); return vent(900); }
    if (await mob.$('.stygt button')) { await trykk('.stygt button', 2); await vent(200); await mob.screenshot({ path: `${ut}/m-oppuss-krangel.png` }); await trykk('.hvem button', 1); return vent(700); }
    if (await mob.$('.faner button')) {
      const i = n++; await trykk('.faner button', i % 7); await vent(180); await trykk('.valg button', [1, 0, 2, 1, 3, 0, 1][i % 7]); await vent(200); if (i % 3 === 0) await mob.screenshot({ path: `${ut}/m-oppuss-kjop${i}.png` });
      if (i === 3) await trykk('.loppe'); if (i === 5) await trykk('.krang'); return vent(450);
    }
    const q = await boks('.flate'); if (!q) return vent(200); for (let j = 0; j < 4; j++) { const y = q.y0 + q.h * (.2 + j * .2); await dra([q.x0 + 20, y], [q.x0 + q.w - 20, y + 20], 8, 14); await opp(); } if (!minne.riv) { minne.riv = 1; await mob.screenshot({ path: `${ut}/m-oppuss-riv.png` }); }
  },
  promp: async () => { // velg dyr, fôr med høyest tall, hold dyret i den grønne stripa, og promp på en annen
    if (await mob.$('.hylle button')) { const i = await mob.$$eval('.hylle button', l => l.map(b => +b.children[1].textContent).reduce((b, x, i, a) => x > a[b] ? i : b, 0)); await trykk('.hylle button', i); if (n++ % 9 === 4) await mob.screenshot({ path: `${ut}/m-promp-for${n}.png` }); return vent(140); }
    if (await mob.$('.liste:not([hidden]) button:not([disabled])')) { await mob.screenshot({ path: `${ut}/m-promp-liste.png` }); await trykk('.liste button:not([disabled])'); minne.promp = 1; return vent(300); }
    const q = await boks('.flate'); if (!q) { if (!minne.dyr && await mob.$('.dyrkort button')) { minne.dyr = 1; await mob.screenshot({ path: `${ut}/m-promp-dyr.png` }); await trykk('.dyrkort button', 2); } return vent(500); }
    const x = q.x0 + q.w / 2, y = async () => mob.evaluate(() => { const f = document.querySelector('.flate'), c = f?.querySelector('canvas'); if (!c) return null; const g = c.getContext('2d'), X = Math.round(c.width * .56), H = c.height; let s = 0, n = 0; const d = g.getImageData(Math.min(c.width - 1, Math.round(c.width * .86)), 0, 1, H).data; for (let i = 0; i < H; i++) if (d[i * 4 + 1] > d[i * 4] + 42 && d[i * 4 + 1] > d[i * 4 + 2] + 6) { s += i; n++; } return n > 8 ? s / n / H : null; });
    await ned(x, q.y0 + q.h * .7); for (let j = 0; j < 26; j++) { const v = await y(); if (v !== null) { minne.y = minne.y ? minne.y + (v - minne.y) * .35 : v; await til(x, q.y0 + q.h * minne.y); } await vent(90); } await mob.screenshot({ path: `${ut}/m-promp-fly.png` }); await opp();
    if (!minne.promp && await mob.$('.stink:not([hidden]):not([disabled])')) await trykk('.stink'); return vent(150);
  },
  lava: async () => { // bygg et hus, si ferdig, send bomba, og pump
    if (await mob.$('.pumpe')) { for (let i = 0; i < 6; i++) { await trykk('.pumpe'); await vent(60); } if (!minne.pump) { minne.pump = 1; await mob.screenshot({ path: `${ut}/m-lava-pump.png` }); } return; }
    if (await mob.$('.folk button')) { await mob.screenshot({ path: `${ut}/m-lava-${await mob.$('.folk.heie') ? 'hei' : 'bombe'}.png` }); await trykk('.folk button', 1); return vent(700); }
    if (await mob.$('.hylle button')) {
      const q = await boks('.tomt'), i = n++; if (!q) return; if (i === 8) { await mob.screenshot({ path: `${ut}/m-lava-bygg.png` }); await trykk('.ferdig'); return vent(600); }
      await trykk('.hylle button', [5, 5, 2, 2, 0, 0, 1, 6][i % 8]); await vent(120); for (const x of [.3, .5, .7]) { await ned(q.x0 + q.w * x, q.y0 + 30); await vent(40); await opp(); await vent(160); } return vent(120);
    }
    return vent(300);
  },
  tavla: async () => { // velg kort eller rop, svar, og kast bomben
    for (const s of ['[data-m]', '[data-s]:not([disabled])', '.veggen.min [data-k]', '.veggen.andres [data-k]']) if (await mob.$(s)) {
      const navn = s.replace(/[^a-z]/g, ''); if (minne.sist === navn && minne.igjen-- > 0) return vent(500); minne.sist = navn; minne.igjen = 6; const alle = (await mob.$$(s)).length; await vent(350);
      await mob.screenshot({ path: `${ut}/m-tavla-${navn}.png` }); await trykk(s, n++ * 7 % alle); return vent(400);
    }
    return vent(300);
  },
  skroll: async () => { // dytt videoene oppover, lik gullvideoene, og trykk vekk reklamen
    const q = await boks('.nt'); if (!q) return vent(200); const t = await mob.$eval('.nt', e => e.dataset.t), snap = async navn => { if (!minne[navn]) { minne[navn] = 1; await mob.screenshot({ path: `${ut}/m-skroll-${navn}.png` }); } };
    if (t === 'r') { await snap('reklame'); await trykk('.vid.av .kryss'); return vent(120); }
    if (t === 'g' && !await mob.$('.vid.av.likt')) { await trykk('.vid.av .hj'); await vent(120); await snap('gull'); return; }
    await dra([q.x, q.y0 + q.h * .72], [q.x, q.y0 + q.h * .36], 4, 12); await opp(); if (++n % 12 === 4) await mob.screenshot({ path: `${ut}/m-skroll-v${n}.png` }); if (await mob.$('.nt.oppned')) await snap('katt'); return vent(130);
  },
  kunst: async () => { // tegn stygt i flere farger, prøv alle knappene, og stem på en annen
    if (await mob.$('.lek [data-i]')) { await vent(500); await mob.screenshot({ path: `${ut}/m-kunst-stem.png` }); await trykk('.lek [data-i]', n++ % 3); return vent(1500); }
    const q = await boks('.kflate'); if (!q || !await mob.$('.kfarger button')) { if (!minne.dom && await mob.$('.kse')) { minne.dom = 1; await mob.screenshot({ path: `${ut}/m-kunst-galleri.png` }); } return vent(400); }
    const i = n++; await trykk('.kfarger button', i % 6); for (let j = 0; j < 3; j++) { const x = q.x0 + q.w * (.2 + .25 * j), y = q.y0 + q.h * (.25 + .12 * (i % 5)); await ned(x, y); for (let s = 1; s <= 16; s++) { await til(x + Math.sin(s * 1.3 + i) * q.w * .14, y + s * q.h * .025); await vent(12); } await opp(); await vent(60); }
    const andre = await mob.$$('.lek button:not([data-f])'); if (andre.length && i < andre.length * 2) await trykk('.lek button:not([data-f])', i % andre.length); if (i % 3 === 1) await mob.screenshot({ path: `${ut}/m-kunst-tegn${i}.png` });
  },
  krig: async () => { // én ordre av hvert slag i de fem rundene, og stormen i den siste
    if (!await mob.$('.lek nav button[data-k]')) { const d = await mob.$('.lek .kkort.nytt'); if (d && !minne['n' + n]) { minne['n' + n] = 1; await mob.screenshot({ path: `${ut}/m-krig-nytt${n}.png` }); } return vent(400); }
    const r = (await mob.textContent('.lek header b')) || ''; if (minne.runde === r) return vent(300); minne.runde = r; const k = ['angrip', 'fred', 'mur', 'angrip', 'angrip'][n++ % 5]; await trykk(`.lek nav button[data-k=${k}]`); await vent(250);
    if (n === 5) { await trykk('.lek .storm'); await vent(200); }
    if (k === 'fred') { await trykk('.venner button'); } else { const l = await mob.$$('.kart g.lyser'), q = l.length && await l[n % l.length].boundingBox(); if (q) { await ned(q.x + q.width / 2, q.y + q.height / 2); await vent(40); await opp(); } }
    await vent(400); await mob.screenshot({ path: `${ut}/m-krig-${n}-${k}.png` });
  },
  premier: async () => { const q = await boks('.lek button') || await boks('.lek'); if (q) { await ned(q.x, q.y); await vent(40); await opp(); } await vent(500); },
};
for (const l of ['delen', 'bilde', 'laat', 'baesj']) GEST[l] = GEST.kviss; for (const l of ['skihopp', 'flaate']) GEST[l] = GEST.skrot;
assert.ok(GEST[lek], 'mangler fingerbevegelse for ' + lek);
let bilde = 0, sist = 0, fasit = 0; const slutt = Date.now() + (+process.env.TID || (GEST[lek] === GEST.skrot ? 150e3 : 60e3));
while (Date.now() < slutt) {
  const f = await tv.evaluate(() => document.body.dataset.fase || ''); const iLek = !!(await mob.$('#app .lek, #app.lek, .lek'));
  if (iLek) { try { await GEST[lek](); } catch (e) { if (!/not attached|detached/.test(e.message)) throw e; } /* skjermen byttet mens fingeren var på vei */ if (Date.now() - sist > 6000 && bilde < 7) { sist = Date.now(); await mob.screenshot({ path: `${ut}/m-${lek}-${bilde}.png` }); await tv.screenshot({ path: `${ut}/t-${lek}-${bilde++}.png` }); } }
  else { await vent(250); if (sendt.some(v => !v?.hei) && !fasit && (!process.env.TEGNER || sendt.some(v => v.d))) { fasit = 1; await vent(1500); await mob.screenshot({ path: `${ut}/m-${lek}-fasit.png` }); await tv.screenshot({ path: `${ut}/t-${lek}-fasit.png` }); if (!process.env.HELE) break; } else if (process.env.TEGNER) { await tv.keyboard.press(' '); await vent(1100); } if ((process.env.HELE || process.env.TEGNER) && fasit) { await tv.keyboard.press(' '); await vent(500); } }
}
if (GEST[lek] === GEST.skrot) { console.log('grep som virket:', Object.keys(minne.G || {}).join(', ')); feil.push(...(minne.svikt || []).map(x => 'grepet virket ikke: ' + x), ...['dratt', 'trykket', 'flyttet', 'teipet', 'gravd', 'fjernet', 'klar', ...(lek === 'skihopp' ? [] : ['knappen'])].filter(g => !minne.G?.[g]).map(g => 'aldri prøvd: ' + g)); }
const bredde = await mob.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight]);
console.log(lek, 'sendt', sendt.length, 'ulike', new Set(sendt.map(v => JSON.stringify(v))).size, 'eksempler', JSON.stringify([...new Map(sendt.map(v => [Object.keys(v || {}).filter(k => k !== 'nr').join(), v])).values()].slice(0, 9)), 'side', bredde.join('/'), 'poeng', (await mob.textContent('#app')).match(/[+−-]\s?\d[\d ]*/)?.[0] || '-', feil.length ? 'FEIL ' + [...new Set(feil)].slice(0, 4).join(' | ') : 'ingen feil');
await b.close(); process.exit(feil.length || !sendt.length ? 1 : 0);
