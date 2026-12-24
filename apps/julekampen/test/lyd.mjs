// Måler lydmotoren i en ekte nettleser: node test/lyd.mjs [uten]
// Hvert navn skal gi lyd, ingenting skal klippe, sløyfene skal være sømløse, og stemmen skal senke musikken. «uten» prøver reservelydene (ingen filer).
import { createServer } from 'node:http'; import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), rot = fileURLToPath(new URL('..', import.meta.url)), uten = process.argv.includes('uten'), feil = [], vent = ms => new Promise(r => setTimeout(r, ms));
const ok = (b, t) => { if (!b) feil.push(t); console.log(b ? 'OK  ' : 'FEIL', t); return b; }, dB = x => (20 * Math.log10(Math.max(x, 1e-6))).toFixed(1);
const tjener = createServer((q, r) => {
  const sti = new URL(q.url, 'http://x').pathname, m = sti.match(/^\/lyd-([a-z0-9-]+)\.mp3$/), fil = m ? `${rot}lyd/${m[1]}.mp3` : sti === '/lyd.js' ? `${rot}public/lyd.js` : null;
  if (sti === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><title>lyd</title><button id="b">Start</button>'); }
  if (!fil || (m && uten) || !existsSync(fil)) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', m ? 'audio/mpeg' : 'text/javascript'); r.end(readFileSync(fil));
}).listen(0); await new Promise(r => tjener.on('listening', r)); const adr = `http://localhost:${tjener.address().port}`;
const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), s = await (await b.newContext()).newPage(); s.on('pageerror', e => ok(false, 'feil på siden: ' + e.message));

await s.addInitScript(() => {
  // Alt som kobles til høyttaleren, avlyttes. Vi teller også oscillatorer (reservelyd) og klipp som er i gang.
  const k = AudioNode.prototype.connect, st = AudioBufferSourceNode.prototype.start, os = OscillatorNode.prototype.start, de = BaseAudioContext.prototype.decodeAudioData; window.blokker = []; window.osc = 0; window.dekodet = 0; window.startet = [];
  AudioNode.prototype.connect = function (m, ...a) {
    const r = k.call(this, m, ...a), c = this.context;
    if (m === c.destination && !window.tapp && c instanceof AudioContext) { const p = window.tapp = c.createScriptProcessor(1024, 2, 2); window.lydC = c; p.onaudioprocess = e => { let t = 0, q = 0; for (let j = 0; j < 2; j++) for (const x of e.inputBuffer.getChannelData(j)) { t = Math.max(t, Math.abs(x)); q += x * x; } window.blokker.push([e.playbackTime, t, Math.sqrt(q / 2048)]); }; k.call(this, p); k.call(p, c.destination); }
    return r;
  };
  AudioBufferSourceNode.prototype.start = function (...a) { const x = { t: a[0] || 0, fra: a[1] || 0, l: this.buffer?.duration, loop: this.loop, A: this.loopStart, B: this.loopEnd, pa: true, buf: this.loop ? this.buffer : null }; window.startet.push(x); this.addEventListener('ended', () => { x.pa = false; }); return st.apply(this, a); };
  OscillatorNode.prototype.start = function (...a) { window.osc++; return os.apply(this, a); };
  BaseAudioContext.prototype.decodeAudioData = function (...a) { return de.apply(this, a).then(r => { window.dekodet++; return r; }); };
  window.maal = async s => { const t0 = window.lydC.currentTime; await new Promise(r => setTimeout(r, s * 1000 + 60)); const l = window.blokker.filter(x => x[0] >= t0); return { topp: Math.max(0, ...l.map(x => x[1])), rms: Math.sqrt(l.reduce((a, x) => a + x[2] ** 2, 0) / Math.max(1, l.length)), lavest: Math.min(1, ...l.map(x => x[2])), n: l.length }; };
});
await s.goto(adr); await s.evaluate(async () => { window.L = await import('/lyd.js'); });
ok(await s.evaluate(() => L.lyd.buss() === null), 'stille før første trykk'); await s.click('#b'); await s.evaluate(() => L.vekk()); await vent(300);
ok(await s.evaluate(() => { const x = L.lyd.buss(); return !!x?.c && !!x?.ut; }), 'lyd.buss() gir { c, ut }');
const mangler = await s.evaluate(l => l.filter(n => typeof L[n] !== (n === 'lyd' ? 'object' : 'function')), ['vekk', 'bryter', 'sang', 'tenk', 'lyd', 'valgtUtgang', 'utgang', 'musikk', 'spenning', 'stikk', 'stemme', 'stemmeAv']); ok(!mangler.length, 'alle eksportene finnes ' + mangler);
const js = statSync(`${rot}public/lyd.js`).size; ok(js < 22e3, `lyd.js er ${js} B (under 22 000)`);
const plan = existsSync(`${rot}lyd/lyd.json`) ? JSON.parse(readFileSync(`${rot}lyd/lyd.json`)) : { musikk: {}, samlinger: {} }, SAML = Object.keys(plan.samlinger);
if (!uten) {
  const f = readdirSync(`${rot}lyd`).filter(x => x.endsWith('.mp3')).map(x => [x, statSync(`${rot}lyd/${x}`).size]), sum = f.reduce((a, x) => a + x[1], 0);
  ok(sum < 10.4e6 && f.every(x => x[1] < 1.6e6), `${f.length} mp3-filer, ${(sum / 1e6).toFixed(2)} MB til sammen, største ${Math.max(...f.map(x => x[1]))} B`);
  await s.waitForFunction(n => window.dekodet >= n, SAML.length + 1, { timeout: 90e3 }); await vent(300);
}

// Effektene, én og én
const EFF = 'virvel smell stas gull kull alarm stopp lur tatt mal kast splatt tone trom inn svar tikk runde fasit seier jackpot mynt mynter kasse hjul terning kort sjetong sus sus2 glitter dunk eksplosjon rakett latter applaus jubel oi buu hjerte gong tyv skrell bjelle pling feil sikring hund vind tada klokke stoy glid svisj skrot-klikk skrot-tilbake skrot-rot skrot-tenning skrot-lift skrot-hvin skrot-krasj skrot-boing skrot-skrens skrot-plask dyr-hund dyr-katt dyr-rev dyr-pinnsvin dyr-skunk dyr-elg dyr-gris dyr-kanin dyr-bitt dyr-tiss dyr-rist dyr-slaas dyr-snork tog-floyte tog-tuff tog-knirk tog-brak tog-plask baesj-press baesj-promp-1 baesj-promp-2 baesj-promp-3 baesj-promp-4 baesj-plopp baesj-klask baesj-dor baesj-bom utst-skrubb utst-borst utst-fon utst-wow utst-tomat utst-blits drink-hell drink-is drink-rist drink-slurk drink-rap marsvin-piip marsvin-piip-1 marsvin-piip-2 marsvin-piip-3 marsvin-lop marsvin-tatt marsvin-fri marsvin-tapt marsvin-hopp marsvin-gnag'.split(' '), linjer = [];
for (const n of EFF) {
  const r = await s.evaluate(async n => { const a = { virvel: [1.2], stas: [2], tone: [1], klokke: [72], stoy: [{}], glid: [60, 72] }[n] || [], o = window.osc; L.lyd[n](...a); const m = await maal(.8); m.osc = window.osc - o; return m; }, n);
  linjer.push([n, r]); if (!(r.topp > .012)) ok(false, `lyd.${n} er stille (topp ${dB(r.topp)})`); if (r.topp >= .985) ok(false, `lyd.${n} klipper`); if (!uten && r.osc && n !== 'glid') ok(false, `lyd.${n} brukte reservelyd`); await vent(350);
}
console.log('     topp/snitt i dBFS: ' + linjer.map(([n, r]) => `${n} ${dB(r.topp)}/${dB(r.rms)}`).join('  ')); ok(linjer.every(([, r]) => r.topp > .012 && r.topp < .985), `alle ${EFF.length} lydene høres, og ingen klipper`);

if (!uten) {
  // Alle klipp i samlefilene: lyd der de skal være, stille mellom dem
  const k = await s.evaluate(async P => {
    const o = new OfflineAudioContext(1, 1, 48e3), ut = {};
    for (const [navn, { klipp }] of Object.entries(P)) {
      const b = await o.decodeAudioData(await (await fetch(`/lyd-${navn}.mp3`)).arrayBuffer()), d = b.getChannelData(0), sr = b.sampleRate; let i = 0; while (Math.abs(d[i]) < .25) i++; const av = i / sr - .1, topp = (a, l) => { let m = 0; for (let j = Math.max(0, Math.round(a * sr)); j < (a + l) * sr && j < d.length; j++) m = Math.max(m, Math.abs(d[j])); return m; };
      ut[navn] = { av, stille: Object.entries(klipp).filter(([, [a, l]]) => topp(a + av, l) < .03).map(x => x[0]), lekk: Math.max(...Object.values(klipp).map(([a, l]) => topp(a + av + l + .02, .06))), n: Object.keys(klipp).length, slutt: Math.max(...Object.values(klipp).map(([a, l]) => a + l)) + av <= b.duration };
    } return ut;
  }, plan.samlinger);
  for (const [n, r] of Object.entries(k)) ok(!r.stille.length && r.lekk < .02 && r.slutt, `${n}: ${r.n} klipp, forskyvning ${(r.av * 1e3).toFixed(1)} ms, mellomrom ${dB(r.lekk)} dBFS ${r.stille.length ? 'STILLE: ' + r.stille : ''}`);

  // Skrensen på snø, damptoget og marsvinpotene går i ring så lenge de blir bedt om, uten hull, og kan kuttes. De to siste er svakere mellom slagene, så der skal hvert sekund være like sterkt
  const sk = await s.evaluate(async () => { await maal(.6); const h = L.lyd['skrot-skrens'](20); await maal(.4); const m = await maal(4); h.kutt(.1); await maal(.4); return { ...m, etter: (await maal(.3)).topp }; });
  ok(sk.lavest > sk.rms * .5 && sk.etter < .003, `skrot-skrens går i ring uten hull (svakeste blokk ${dB(sk.lavest)}, snitt ${dB(sk.rms)} dBFS) og stopper med kutt()`);
  for (const n of ['tog-tuff', 'marsvin-lop']) {
    const tu = await s.evaluate(async n => { const h = L.lyd[n](30), v = []; await maal(.3); for (let i = 0; i < 6; i++) v.push((await maal(1.14)).rms); h.kutt(.1); await maal(.4); return { v, etter: (await maal(.3)).topp }; }, n);
    ok(Math.min(...tu.v) > Math.max(...tu.v) * .6 && tu.etter < .003, `${n} går i ring uten hull (${tu.v.map(dB).join(' ')} dBFS) og stopper med kutt()`);
  }

  // Hver låt i drift: den høres, og skjøten i den lyden som faktisk spilles, måles. Det brattere spranget ved skjøten skal ikke skille seg ut fra resten,
  // og musikken etter skjøten skal være den samme som fila fortsetter med (altså ingen feil lengde). Under 1500 Hz, for der er mp3 nesten tapsfri.
  const lager = s => s.waitForFunction(() => window.startet.some(x => x.loop && x.pa && x.t > window.lydC.currentTime - 2) || window.startet.some(x => !x.loop && x.pa && x.l < 30 && x.l > 10), null, { timeout: 30e3 });
  for (const [navn, m] of Object.entries(plan.musikk)) {
    await s.evaluate(n => { L.musikk(n, { fade: .2 }); }, navn); await lager(s); const r = await s.evaluate(async () => { await maal(.4); return maal(1); });
    ok(r.rms > .012 && r.topp < .985, `musikk('${navn}') spiller (${dB(r.rms)} dBFS)`); if (!m.sloyfe) continue;
    const l = await s.evaluate(async n => {
      const ut = [], lav = (d, a, l) => { const y = new Float32Array(l); let p = 0, q = 0, r = 0; for (let i = -2000; i < l; i++) { p += .2 * (d[a + i] - p); q += .2 * (p - q); r += .2 * (q - r); if (i >= 0) y[i] = r; } return y; };
      for (const x of window.startet.filter(x => x.loop && x.pa && x.t > window.lydC.currentTime - 4).slice(-n)) {
        const b = x.buf, sr = b.sampleRate, A = Math.round(x.A * sr), B = Math.round(x.B * sr), o = new OfflineAudioContext(2, sr * 2, sr), q = o.createBufferSource(); q.buffer = b; q.loop = true; q.loopStart = x.A; q.loopEnd = x.B; q.connect(o.destination); q.start(0, x.B - 1); const u = await o.startRendering();
        for (let k = 0; k < b.numberOfChannels; k++) { const d = b.getChannelData(k), y = u.getChannelData(k), l = Math.round(.12 * sr), p = lav(d, A, l), f = lav(d, B, l); let e = 0, w = 0; for (let i = 0; i < l; i++) { e += (p[i] - f[i]) ** 2; w += p[i] ** 2; } let her = 0, rundt = 0; for (let i = sr - 2400; i < sr + 2400; i++) { const v = Math.abs(y[i] - y[i - 1]); if (Math.abs(i - sr) < 4) her = Math.max(her, v); else rundt = Math.max(rundt, v); } ut.push([1 - Math.sqrt(e / Math.max(1e-9, w)), her, her / Math.max(1e-6, rundt)]); }
      } return ut;
    }, m.filer.length);
    ok(l.length >= m.filer.length && l.every(x => x[0] > .8 && x[2] < 1.05), `  skjøten: ${(Math.min(...l.map(x => x[0])) * 100).toFixed(0)} % lik fortsettelsen, sprang ${Math.max(...l.map(x => x[1])).toFixed(4)}, ${(Math.max(...l.map(x => x[2])) * 100).toFixed(0)} % av det bratteste rundt`);
  }
  const u = await s.evaluate(async () => { L.musikk('lobby'); await maal(1.5); const n = window.startet.length; L.musikk('lobby'); L.musikk('lobby'); const likt = window.startet.length === n; const for_ = await maal(1); L.musikk('kupp'); const over = await maal(1.4); L.musikk(false, { fade: .3 }); await maal(.9); return { likt, for_, over, etter: await maal(.4) }; });
  ok(u.likt, 'samme låt to ganger gjør ingenting'); ok(u.over.rms > u.for_.rms * .25 && u.over.topp < .985, `krysstoning uten hull (${dB(u.for_.rms)} → ${dB(u.over.rms)} dBFS)`); ok(u.etter.topp < .003, `musikk(false) blir stille (${dB(u.etter.topp)} dBFS)`);
  const l = await s.evaluate(async () => { let r = 1; L.tenk(() => r); await maal(1.6); const a = await maal(2.4); r = .5; await maal(1.5); const b = await maal(2.4); r = .02; await maal(1.5); const c = await maal(2.4), lag = window.startet.filter(x => x.loop && x.pa); L.tenk(false); await maal(1); return { a, b, c, stille: (await maal(.3)).topp, lag: lag.slice(-3).map(x => [x.t, x.fra, x.A, x.B]) }; });
  ok(l.lag.length === 3 && l.lag.every(x => x.every((v, i) => Math.abs(v - l.lag[0][i]) < 1e-9)), 'de tre lagene i tenkemusikken går i takt'); ok(l.c.rms > l.a.rms * 1.35, `tenkemusikken strammes til: ${dB(l.a.rms)} → ${dB(l.b.rms)} → ${dB(l.c.rms)} dBFS`); ok(l.stille < .003, 'tenk(false) blir stille');

  // Stikk og stemme senker musikken. Vi måler på musikkbussen, så vi ser musikken alene
  const st = Object.keys(plan.samlinger.stikk?.klipp || {}), ta = SAML.filter(x => x.startsWith('tale')).flatMap(x => Object.keys(plan.samlinger[x].klipp));
  await s.evaluate(async () => { const { c, bus } = L.lyd.buss(), a = window.an = c.createAnalyser(); a.fftSize = 32768; bus.M2.connect(a); window.nivaa = () => { const d = new Float32Array(a.fftSize); a.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((q, x) => q + x * x, 0) / d.length); }; L.musikk('kasino'); await maal(2.5); });
  const senket = await s.evaluate(async ({ st, ta }) => { const f = window.nivaa(); L.stikk(st); await maal(1.1); const s1 = window.nivaa(); await maal(4); const e1 = window.nivaa(), l = L.stemme(ta); await maal(1.1); const s2 = window.nivaa(); await maal(Math.max(.5, l - 1.1 + 1.6)); return { f, s1, e1, s2, e2: window.nivaa(), l }; }, { st: 'rett', ta: ta[0] });
  ok(senket.e1 / senket.f > .5, `musikken kommer opp igjen etter stikket (${dB(senket.f)} → ${dB(senket.s1)} → ${dB(senket.e1)})`);
  if (ta.length) {
    ok(senket.s2 < senket.e1 * .55, `stemmen senker musikken med ${dB(senket.s2 / senket.e1)} dB`); ok(senket.e2 > senket.s2 * 1.6, `og musikken kommer tilbake (${dB(senket.e2)} dBFS)`);
    const av = await s.evaluate(async ([a, b]) => { const paa = () => window.startet.filter(x => !x.loop && x.pa && x.l > 20).length; L.musikk(false, { fade: .1 }); await maal(.8); const n0 = paa(); L.stemme(a); await maal(.4); const n1 = paa(); L.stemme(b); await maal(.4); const n2 = paa(); const ukjent = L.stemme('finnes-ikke'), r = L.stemme('stjalet'); L.stemmeAv(true); await maal(.4); const n3 = paa(), taus = L.stemme(a), h = localStorage.getItem('jk-stemme-av'); L.stemmeAv(false); return { n0, n1, n2, n3, ukjent, r, taus, h, h2: localStorage.getItem('jk-stemme-av') }; }, [ta[0], ta[1]]);
    ok(av.n1 === av.n0 + 1 && av.n2 === av.n0 + 1, 'en ny replikk avbryter den gamle'); ok(av.ukjent === 0, 'ukjent replikk gir ingen lyd og ingen feil'); ok(av.r > 0, `stemme('stjalet') trekker en av variantene`); ok(av.n3 === av.n0 && av.taus === 0 && av.h === '1' && !av.h2, 'stemmeAv slår av, huskes, og slår på igjen');
    const tale = []; for (const id of ta) { const r = await s.evaluate(async id => { const l = L.stemme(id); const m = await maal(.9); return { l, ...m }; }, id); if (!(r.l > .5 && r.topp > .05 && r.topp < .985)) ok(false, `replikken ${id} høres ikke`); tale.push(r.topp); } ok(tale.every(x => x > .05), `alle ${ta.length} replikkene høres (topp ${dB(Math.min(...tale))} til ${dB(Math.max(...tale))} dBFS)`); await vent(500);
  }
  for (const n of st) { const r = await s.evaluate(async n => { const o = window.osc, l = L.stikk(n), m = await maal(n === 'virvel' ? 2.5 : .9); return { l, osc: window.osc - o, ...m }; }, n); if (!(r.l > .5 && r.topp > .05 && r.topp < .985 && !r.osc)) ok(false, `stikk('${n}') svikter: ${JSON.stringify(r)}`); } ok(true, `alle ${st.length} stikkene høres`);
}
const mye = await s.evaluate(async ([st, ta]) => { L.musikk('seier', { fade: .1 }); await maal(1.2); L.stikk('jackpot'); L.stemme('velkommen'); for (let i = 0; i < 6; i++) for (const n of ['eksplosjon', 'gong', 'dunk', 'kull', 'jubel']) L.lyd[n](); return maal(1.5); }, []);
ok(mye.topp < .985 && mye.topp > .3, `30 effekter, stikk, stemme og musikk samtidig klipper ikke (topp ${dB(mye.topp)} dBFS)`);
const br = await s.evaluate(async () => { const av = L.bryter(); await maal(.2); const m = await maal(.3), paa = L.bryter(); await L.utgang(''); return { av, m: m.topp, paa, u: L.valgtUtgang() }; }); ok(br.av === false && br.m < .001 && br.paa === true && br.u === '', 'lydknappen og høyttalervalget virker');
ok(!feil.length, feil.length ? `${feil.length} feil` : 'ferdig'); await b.close(); tjener.close(); process.exit(feil.length ? 1 : 0);
