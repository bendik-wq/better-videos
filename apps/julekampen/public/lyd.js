// Lydmotoren på TV-en: musikk, stikk, effekter og programleder gjennom én mikser med felles rom og en begrenser til slutt.
// Filene (/lyd-<navn>.mp3) hentes i bakgrunnen. Til de er framme, eller hvis de mangler, lages lyden her og nå med Web Audio.
// F skrives av lyd/lag/pakk.py. m: musikk og sløyfelengde («*3» er tre lag, «!» spilles én gang). Resten er samlefiler med «navn hundredeler»: første klipp på 0,3 s, 0,1 s mellom, og «lek-» er forstavelse for dem som følger.
const F = {"m":"lobby 65.08 tenk*3 28.8 fort1 44.65 fort2 37.89 fort3 44.65 rolig 45.41 kupp 47.14 kasino 53.93 vedde 16.55 stilling! 13.53 finale 34.29 seier 50.91 rom 45","effekter":"trom 5 tikk 7 svar 40 inn 80 hjul 7 pling 92 alarm 150 applaus 453 bjelle 103 buu 202 dunk 80 eksplosjon 173 feil 68 glitter 170 gong 290 gull 160 hjerte 45 hund 97 jubel 255 kasse 115 kast 34 kort 24 kull 160 latter 240 lur 45 mal 82 mynt 80 mynter 182 oi 130 rakett 220 sikring 223 sjetong 25 skrell 93 splatt 37 stopp 62 sus 62 sus2 69 tada 177 tatt 89 terning 75 tyv 116 vind 274 s60 130 s67 130 s74 130 s81 130 s88 130 s95 130 t33 90 t41 90 t49 90 t57 90 t65 90","stikk":"apning 977 runde-a 433 runde-b 537 runde-c 496 rett 232 feil 185 gull 470 ran 412 virvel 450 smell 362 tyveri 271 tap 399 gevinst 357 jackpot 689 nyleder 425"};
const K = { effekter: {}, stikk: {}, tale: {} }, TONER = { sine: [], triangle: [] }, MUS = {}, { m, ...S } = F, samlet = Object.keys(S);
(m || '').replace(/(\S+?)(?:\*(\d)|(!))? (\S+)/g, (_, n, a, e, l) => { MUS[n] = { filer: a ? [...Array(+a)].map((_, i) => `${n}-${i + 1}`) : [n], L: +l, engang: !!e }; });
for (const f of samlet) { let t = .3, p = '', navn; for (const x of S[f].split(' ')) if (x.endsWith('-')) p = x === '-' ? '' : x; else if (!navn) navn = p + x; else { const l = x / 100, m = /^([st])(\d+)$/.exec(navn); if (m) TONER[m[1] === 's' ? 'sine' : 'triangle'].push([+m[2], t, l]); else K[f.split('-')[0]][navn] = [f, t, l]; t += l + .1; navn = ''; } }

let c, ut, inn, bus, klang, paa = true, omvei, stoyBuf;
const husk = (n, v) => { try { if (v === undefined) return localStorage.getItem(n) || ''; localStorage.setItem(n, v); } catch {} return ''; }, klem = x => Math.max(0, Math.min(1, x || 0));
let utId = husk('jk-utgang'), taus = husk('jk-stemme-av') === '1';
const kjor = () => c?.state === 'running', na = () => c.currentTime, G = (v, ...til) => { const g = c.createGain(); g.gain.value = v; til.forEach(x => g.connect(x)); return g; };

// Mikseren: alt møtes i inn, går gjennom begrenseren og ut. Kurven til slutt slipper aldri gjennom mer enn 0,97.
function bygg() {
  const komp = c.createDynamicsCompressor(), myk = c.createWaveShaper(), sr = c.sampleRate, n = Math.floor(sr * 1.1), ir = c.createBuffer(2, n, sr);
  ut = G(paa ? 1 : 0, c.destination); myk.connect(ut);
  myk.curve = Float32Array.from({ length: 4097 }, (_, i) => { const x = (i / 2048 - 1) * 4, a = Math.abs(x); return Math.sign(x) * (a < .8 ? a : .8 + .17 * Math.tanh((a - .8) / .17)); });
  komp.threshold.value = -9; komp.knee.value = 6; komp.ratio.value = 14; komp.attack.value = .002; komp.release.value = .16; komp.connect(G(.25 * .87, myk)); // kompressoren forsterker selv 1,56 ganger, så stille lyd kommer 1,36 ganger ut
  inn = G(1, komp);
  // Et lite, varmt rom: tidlige ekko og en hale som blir mørkere
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (Math.random() * 2 - 1 - y) * (.55 - .42 * u); d[i] = i < sr * .009 ? 0 : y * (1 - u) * Math.exp(-5.2 * u) * .5; } for (const t of [.011, .017, .023, .031, .042]) d[Math.floor(sr * (t + k * .0017))] += .3 * (1 - t * 14) * (k ? 1 : -1); }
  klang = c.createConvolver(); klang.buffer = ir; klang.connect(G(.8, inn));
  const M2 = G(1, inn), M1 = G(1, M2), rom = v => G(v, klang);
  bus = { M1, M2, musikk: G(.6, M1), stikk: G(.95, inn), stemme: G(1.05, inn, rom(.07)), effekt: G(.9, inn, rom(.1)), bygg: G(.5, inn, rom(.24)), egne: G(.37, inn) }; // M1 senkes av stikk, M2 av stemmen
}
export const vekk = () => { try { c ||= new AudioContext(); if (!ut) { bygg(); if (utId) rute(utId).catch(() => {}); c.onstatechange = startMusikk; hentAlt(); } c.resume().then(startMusikk, () => {}); } catch {} };
// Hvilken høyttaler lyden går til. '' følger maskinen. I Firefox går lyden en omvei om et lydelement.
async function rute(id) {
  if (c.setSinkId) return c.setSinkId(id);
  omvei ||= (() => { const d = c.createMediaStreamDestination(), a = new Audio(); a.srcObject = d.stream; return { d, a }; })();
  await omvei.a.setSinkId(id); await omvei.a.play(); ut.disconnect(); ut.connect(id ? omvei.d : c.destination);
}
export const valgtUtgang = () => utId;
export async function utgang(id) { vekk(); await rute(id); utId = id; husk('jk-utgang', id); }
export const bryter = () => { paa = !paa; if (ut) ut.gain.value = paa ? 1 : 0; return paa; };

// --- Filene ---
const raa = {}, lyder = {}, venter = {}, rekkefolge = [...new Set([...samlet.slice(0, 1), ...MUS.lobby?.filer || [], ...samlet, ...Object.values(MUS).flatMap(m => m.filer)])];
const hentRaa = n => raa[n] ||= fetch(`/lyd-${n}.mp3`, { priority: 'low' }).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).catch(e => { delete raa[n]; throw e; });
// Dekoderne legger til litt stillhet. Samlefilene har et knepp på 0,1 sekund, så vi ser hvor mye.
const hent = n => venter[n] ||= hentRaa(n).then(b => c.decodeAudioData(b.slice(0))).then(b => {
  b.av = 0; if (S[n]) { const d = b.getChannelData(0), m = b.sampleRate * .25; let i = 0; while (i < m && Math.abs(d[i]) < .25) i++; if (i < m) b.av = i / b.sampleRate - .1; delete raa[n]; } return lyder[n] = b;
}).catch(e => { delete venter[n]; throw e; });
let henter = false;
async function hentAlt(runde = 0) { // effektene først, så lobbyen, så resten, én om gangen
  if (henter) return; henter = true; let feil = 0;
  for (const n of rekkefolge) try { await (c && (S[n] || n === 'lobby') ? hent(n) : hentRaa(n)); } catch { feil++; }
  henter = false; if (feil && runde < 5) setTimeout(hentAlt, 15e3 * (runde + 1), runde + 1); else if (c && samlet.some(n => !venter[n])) hentAlt(runde + 1);
}
if (typeof document !== 'undefined') setTimeout(hentAlt, 1200);

// --- Klipp fra samlefilene ---
let stemmer = 0;
function klipp(k, { t = 0, v = 1, rate = 1, til = bus?.effekt, l = 99, fra = 0, inn: a = .003, slipp: r = .03 } = {}) {
  const b = lyder[k?.[0]]; if (!b || !kjor()) return null; if (stemmer > 40) return {};
  const len = Math.max(.02, Math.min(l, (k[2] - fra) / rate)), s = c.createBufferSource(), g = c.createGain(), T = na() + t, S = Math.max(T + a, T + len - r);
  s.buffer = b; s.playbackRate.value = rate; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.setValueAtTime(v, S); g.gain.linearRampToValueAtTime(0, S + r);
  s.connect(g).connect(til); stemmer++; s.onended = () => { stemmer--; }; s.start(T, Math.max(0, k[1] + b.av + fra), len * rate + .05); s.stop(T + len + .03);
  return { len, T, kutt: (f = .05) => { const x = Math.max(T, na()); g.gain.cancelScheduledValues(x); g.gain.setTargetAtTime(0, x, f / 3); s.stop(x + f * 1.7); } };
}
const senk = (g, T, l, til, opp) => { g.gain.cancelScheduledValues(T); g.gain.setTargetAtTime(til, T, .045); g.gain.setTargetAtTime(1, T + l, opp); };

// --- Musikken: vi husker hva som er ønsket, og starter det når både fila og lydmotoren er klar ---
let mus = null, onske = null, spent = 0, eier = ''; const husket = {}, brukt = [];
const lagVol = (i, n) => { if (n < 2 || !i) return 1; const u = klem((spent - [0, .1, .45][i]) / .4); return u * u * (3 - 2 * u); };
export function spenning(u) { spent = klem(u); if (mus) mus.lag.forEach((l, i, a) => l.g.gain.setTargetAtTime(lagVol(i, a.length), na(), .3)); }
export function musikk(navn, { fade = .8, fra } = {}) {
  if (!navn) { onske = null; reserve(); return slipp(fade); }
  if (onske?.navn === navn) return;
  onske = { navn, fade, fra }; reserve(); startMusikk();
}
function slipp(fade) { // toner ut, og husker hvor vi var
  if (!mus) return; const m = mus, t = na(); mus = null; husket[m.navn] = [t, m.fra + t - m.t];
  m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, fade / 4); m.lag.forEach(l => l.s.stop(t + fade * 1.6 + .03));
}
function startMusikk() {
  const o = onske, M = MUS[o?.navn], filer = M?.filer || []; if (!o || !kjor() || mus?.navn === o.navn) return;
  if (!M || filer.some(f => !lyder[f])) { slipp(.6); if (!o.ventet) { o.ventet = 1; setTimeout(() => onske === o && !mus && reserve(o.navn), M ? 900 : 0); Promise.all(filer.map(hent)).then(startMusikk, () => {}); } return; }
  reserve(); slipp(o.fade); const { L, engang } = M, g = G(0, bus.musikk), t = na() + .03, h = husket[o.navn], fra = o.fra ?? (h && !engang && t - h[0] < 15 ? h[1] % L : 0); // slapp vi den nettopp, fortsetter den der den var
  g.gain.setTargetAtTime(1, t, Math.max(.01, o.fade / 4));
  const lag = filer.map((f, i) => { const s = c.createBufferSource(), x = G(lagVol(i, filer.length), g); s.buffer = lyder[f]; if (!engang) { s.loop = true; s.loopStart = .1; s.loopEnd = .1 + L; } s.connect(x); s.start(t, .1 + fra); return { s, g: x }; });
  const m = mus = { navn: o.navn, g, lag, t, fra }; if (engang) lag[0].s.onended = () => { if (mus === m) { mus = null; if (onske === o) onske = null; } };
  for (const f of filer) { const i = brukt.indexOf(f); if (i >= 0) brukt.splice(i, 1); brukt.push(f); } while (brukt.length > 7) { const f = brukt.shift(); delete lyder[f]; delete venter[f]; } // ferdig pakket ut tar musikken mye minne
}
const REFRENG = 'e1e1e2e1e1e2e1g1c1.5d.5e4f1f1f1.5f.5f1e1e1e.5e.5e1d1d1e1d2g2e1e1e2e1e1e2e1g1c1.5d.5e4f1f1f1.5f.5f1e1e1e.5e.5g1g1f1d1c4'.match(/[a-g][\d.]+/g).map(x => [{ c: 72, d: 74, e: 76, f: 77, g: 79 }[x[0]], +x.slice(1)]);
let resTimer = 0, sangNr = 0;
function reserve(navn) { // enkel musikk til fila er hentet: Jingle Bells, eller en lav puls i de spente
  clearTimeout(resTimer); if (!navn) return; let i = sangNr;
  const fort = /^(fort|kasino)/.test(navn), glad = fort || /^(lobby|seier|rom|stilling)/.test(navn), M = [45, 0, 57, 60, 45, 64, 57, 0, 41, 0, 53, 57, 43, 62, 55, 59];
  const neste = () => {
    let vent = 320 - 170 * spent;
    if (glad) { const [n, l] = REFRENG[i]; klokke(n, 0, 1.1, .1); if (l >= 1) klokke(n - 24, 0, .5, .08, 'triangle'); sangNr = i = (i + 1) % REFRENG.length; vent = l * (fort ? 200 : 300) + (i ? 0 : 1500); }
    else { const n = M[i++ % 16]; if (n) klokke(n, 0, .35, .07, 'triangle'); if (spent > .7) glid(36, 24, { l: .12, v: .22, type: 'sine' }); }
    resTimer = setTimeout(neste, vent);
  }; neste();
}
let fortNr = -1, fortSist = -1e9;
export function sang(spill) { // true: lobbymusikken, 'fort': en av de tre raske, false: stille
  if (!spill) { if (eier === 'sang') { eier = ''; fortSist = performance.now(); musikk(false, { fade: .2 }); } return; }
  if (spill === 'fort' && !(eier === 'sang' && /^fort/.test(onske?.navn)) && performance.now() - fortSist > 12e3) fortNr++; // «Nissen snur seg» skal høres ut som én låt
  eier = 'sang'; musikk(spill === 'fort' ? 'fort' + (1 + Math.max(0, fortNr) % 3) : 'lobby', { fade: spill === 'fort' ? .3 : .8 });
}
let tenkTimer = 0; // Tenkemusikk som strammes til. rest() gir andelen tid som er igjen, 1 til 0.
export function tenk(rest) {
  clearInterval(tenkTimer); if (!rest) { if (eier === 'tenk') { eier = ''; musikk(false, { fade: .4 }); } return; }
  eier = 'tenk'; const maal = () => spenning(1 - rest()); maal(); musikk('tenk', { fade: .5 }); tenkTimer = setInterval(maal, 250);
}

// --- Stikk og stemme ---
let sisteStikk, sisteTale; const sisteNr = {};
const velg = (gr, navn) => { if (K[gr][navn]) return K[gr][navn]; const l = Object.keys(K[gr]).filter(x => x.startsWith(navn + '-')), n = l.length; let i = Math.floor(Math.random() * n); if (l[i] === sisteNr[navn]) i = (i + 1) % n; return K[gr][sisteNr[navn] = l[i]]; };
// Korte fanfarer. Musikken senkes imens, og et nytt stikk kutter det forrige. stikk('runde') trekker a, b eller c. Gir lengden i sekunder.
export function stikk(navn, { etter = 0, l, fra = 0, v = 1 } = {}) {
  if (!kjor()) return 0; const s = klipp(velg('stikk', navn), { t: etter, til: bus.stikk, l, fra, v, slipp: .04, inn: fra ? .05 : .002 });
  sisteStikk?.kutt?.(navn === 'smell' ? .05 : .25); sisteStikk = s; if (!s?.T) { spill(R[navn] || R[navn.split('-')[0]] || R.mal); return 0; }
  senk(bus.M1, s.T, Math.max(.2, s.len - .5), .32, .35); return etter + s.len;
}
// Programlederen. Ukjent replikk gir ingen lyd, og en ny avbryter den gamle. stemme('stjalet') trekker en av stjalet-1, -2 …
export function stemme(id, { etter = 0 } = {}) {
  if (!kjor() || taus) return 0; const s = klipp(velg('tale', id), { t: etter, til: bus.stemme, slipp: .02 }); if (!s?.T) return 0;
  sisteTale?.kutt(.09); sisteTale = s; senk(bus.M2, s.T, s.len, .3, .28); return etter + s.len;
}
// stemmeAv(true) slår programlederen av, stemmeAv(false) på, stemmeAv() svarer bare. Valget huskes.
export const stemmeAv = v => { if (v !== undefined) { taus = !!v; husk('jk-stemme-av', taus ? '1' : ''); if (taus) { sisteTale?.kutt(.1); if (bus) senk(bus.M2, na(), 0, 1, .2); } } return taus; };

// --- Byggeklosser for lekene ---
const hz = n => 440 * 2 ** ((n - 69) / 12);
function klokke(n, t = 0, lengde = .9, styrke = .22, type = 'sine') {
  if (!kjor()) return;
  const T = TONER[type], b = T?.length && lyder[samlet[0]], s = na() + t; // ekte klokkespill og pizzicato når samlingen er hentet
  if (b) {
    const [m, fra, len] = T.reduce((a, x) => Math.abs(x[0] - n) < Math.abs(a[0] - n) ? x : a), o = c.createBufferSource(), v = c.createGain(), r = 2 ** ((n - m) / 12), l = Math.min(Math.max(lengde, .12), len / r);
    o.buffer = b; o.playbackRate.value = r; v.gain.setValueAtTime(styrke * 2.6, s); v.gain.exponentialRampToValueAtTime(styrke * .002 + 1e-5, s + l); o.connect(v).connect(bus.bygg); o.start(s, fra + b.av, len); o.stop(s + l); return;
  }
  for (const [f, v] of [[1, 1], [2.76, .35], [5.4, .12]]) {
    const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = hz(n) * f;
    a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(styrke * v, s + .006); a.gain.exponentialRampToValueAtTime(.0001, s + lengde / f ** .5); o.connect(a).connect(bus.bygg); o.start(s); o.stop(s + lengde);
  }
}
// Støy gjennom et filter blir til virvler, snø, vind og smell.
function stoy({ t = 0, l = .2, f = 1200, til = f, q = 1, v = .3, type = 'bandpass' } = {}) {
  if (!kjor()) return;
  if (!stoyBuf) { stoyBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = stoyBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const a = c.createBufferSource(), b = c.createBiquadFilter(), s = na() + t; a.buffer = stoyBuf; a.loop = true; b.type = type; b.Q.value = q;
  b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(til, s + l); form(a.connect(b), s, l, v); a.start(s, Math.random()); a.stop(s + l);
}
const form = (x, s, l, v) => { const k = G(0, bus.bygg); k.gain.setValueAtTime(0, s); k.gain.linearRampToValueAtTime(v, s + Math.min(.004, l / 4)); k.gain.exponentialRampToValueAtTime(.0001, s + l); x.connect(k); };
function glid(fra, til, { t = 0, l = .4, v = .25, type = 'triangle' } = {}) {
  if (!kjor()) return;
  const o = c.createOscillator(), s = na() + t; o.type = type; o.frequency.setValueAtTime(hz(fra), s); o.frequency.exponentialRampToValueAtTime(hz(til), s + l); form(o, s, l, v); o.start(s); o.stop(s + l);
}

// --- Reservelydene ---
// k: klokke(tone, t, lengde, styrke, type). s: støy(t, lengde, fra, til, styrke, q, type). g: glid(fra, til, t, lengde, styrke, type). f: folk(lengde)
const spill = (r, opp = 0) => r.split(' ').forEach(x => {
  const [a, b, d, e, f, g, h] = x.slice(1).split(',').map(Number), T = i => ['sine', 'triangle', 'sawtooth', 'square', 'bandpass', 'lowpass'][i];
  if (x[0] === 'k') klokke(a + opp, b, d, e, T(f)); else if (x[0] === 'g') glid(a, b, { t: d, l: e, v: f, type: T(g) }); else if (x[0] === 's') stoy({ t: a, l: b, f: d, til: e, v: f, q: g, type: T(h) });
  else for (let i = 0; i < a * 26; i++) stoy({ t: i / 26 + Math.random() * .03, l: .06, f: 1100 + Math.random() * 1400, v: .16 * Math.min(1, 2 - 2 * i / (a * 26)), q: 1.4 });
});
const SMELL = 's0,.9,5200,300,.32,1,5 g48,24,0,.5,.5,0', RUNDE = 'k67,0,1.2 k72,.11,1.2 k76,.22,1.2 k79,.33,1.2 k84,.44,1.2', SEIER = 'k72,0,1.8 k72,.15,1.8 k72,.3,1.8 k76,.45,1.8 k79,.7,1.8 k76,.95,1.8 k79,1.1,1.8 k84,1.25,1.8', KULL = 'g60,30,0,1.1,.32,2 g54,26,.06,1.2,.28,2 s0,1.3,2400,90,.5,1,5', MAL = 'k79,0,.6 k84,.06,.6 k88,.12,.6', KORT = 's0,.09,1400,5200,.3', SUS = 's0,.5,300,3200,.3,1.2';
const TYV = 'k48,0,.14,.16,1 k51,.17,.14,.16,1 k48,.34,.14,.16,1 k51,.51,.14,.16,1', ALARM = [0, .3, .6, .9].map(t => `g76,83,${t},.16,.16,3 g83,76,${t + .15},.16,.16,3`).join(' ');
const R = {
  apning: SEIER, runde: RUNDE, rett: 'k72,0,1.4 k76,.07,1.4 k79,.14,1.4', ran: ALARM, smell: SMELL, tyveri: TYV, tap: KULL, gevinst: MAL, jackpot: SEIER, nyleder: RUNDE, alarm: ALARM, kull: KULL, mal: MAL, kort: KORT, sus: SUS, sus2: SUS, skrell: SMELL, tyv: TYV,
  gull: 'k72 k76,.05 k79,.09 k83,.14 k84,.18 k88,.23 k91,.27 k95,.32 s0,1,3000,9000,.12', stopp: 'g82,70,0,.35,.3,3 s0,.3,4000,400,.3', lur: 'g70,76,0,.16,.12,1', tatt: 'g64,40,0,.45,.26,2 s0,.25,900,900,.3', trom: 'k100,0,.05,.05', inn: 'k79 k84,.1', svar: 'k88,0,.3,.1', tikk: 'k96,0,.12,.16', kast: 's0,.3,500,2600,.3,2', splatt: 's0,.22,1500,180,.5,1,5 g50,34,0,.14,.3,0',
  mynt: 'k84,0,.1 k91,.07,.5', mynter: 'k88 k93,.06 k98,.12 k91,.18 k96,.24', kasse: KORT + ' k93,.1', hjul: 's0,.03,2400,2400,.3,3', terning: 's0,.03,1900,1900,.3,4 s.1,.03,2700,2700,.3,4 s.2,.03,2200,2200,.2,4', sjetong: 's0,.03,4200,4200,.3,7 s.06,.03,4200,4200,.3,7', glitter: 'k96,0,.5,.07 k98,.1,.5,.07 k103,.2,.5,.07', dunk: 'g45,28,0,.22,.5,0', eksplosjon: SMELL + ' s0,1.7,900,50,.6,1,5', rakett: 's0,2.2,300,2400,.4 g40,76,0,2,.1,2',
  latter: 'g50,45,0,.22,.3,2 g49,44,.32,.22,.3,2 g47,42,.65,.3,.3,2', applaus: 'f2', jubel: 'f2 s0,1.8,700,1500,.2,2', oi: 'g57,60,0,.5,.08,2 g64,67,0,.5,.08,2', buu: 'g45,42,0,1,.1,2 g50,47,0,1,.1,2', hjerte: 'g38,28,0,.14,.5,0 g36,26,.2,.16,.38,0', gong: 'k40,0,3,.3', bjelle: 'k91,0,1.4', pling: 'k88', feil: 'g50,47,0,.45,.25,2', sikring: 's0,.03,1700,1700,.3,4 s.2,.03,1700,1700,.3,4 g36,24,.4,.6,.5,0', hund: 'g62,50,0,.13,.4,2 g62,50,.24,.13,.4,2', vind: 's0,2.6,400,900,.3,2', tada: 'k67,0,.18 k64,.16,1.2 k67,.16,1.2 k72,.16,1.2',
};
const virvel = s => { const n = Math.round(s * 22); for (let i = 0; i < n; i++) stoy({ t: i / 22, l: .07, f: 260 + i * 6, v: .10 + .28 * (i / n) ** 2, q: .8 }); };
const trinn = n => [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][Math.max(0, Math.min(12, n | 0))];
const VALG = { mynt: n => ({ rate: 2 ** (trinn(n) / 12) }), applaus: l => ({ l: l > 0 ? l : 2, slipp: .7 }) };
export const lyd = {
  klokke, stoy, glid, musikk, spenning, stikk, stemme,
  buss: () => kjor() ? { c, ut: bus.egne, bus } : null, // for leker som bygger egne instrumenter
  // Virvelen stiger alltid mot slutten, uansett hvor lang den skal være
  virvel: (s = 3) => { const k = K.stikk.virvel, L = k?.[2]; if (!lyder[k?.[0]]) return virvel(s); for (let t = 0; t < s - .01;) { const r = s - t, d = r > L ? Math.min(L * .4, r - L + .1) : r; klipp(k, { t, til: bus.stikk, fra: r > L ? 0 : L - r, l: d + .04, inn: .04, slipp: .04 }); t += d; } },
  smell: () => stikk('smell'), runde: () => stikk('runde'), fasit: () => stikk('rett'), seier: () => stikk('jackpot'), jackpot: () => stikk('jackpot'), tone: n => klokke([72, 76, 79, 84][n], 0, .8, .26),
  stas: i => { [0, 4, 7, 12].forEach((d, k) => klokke(76 + Math.min(i, 7) * 2 + d, k * .05, .7, .15)); klipp(K.effekter.glitter, { v: .35 }); },
};
for (const n in R) lyd[n] ||= a => { klipp(K.effekter[n], VALG[n]?.(a) || { rate: .98 + Math.random() * .04 }) || spill(R[n], n === 'mynt' ? trinn(a) : 0); };
