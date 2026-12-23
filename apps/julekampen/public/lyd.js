// All lyd lages her og nå med Web Audio. «Jingle Bells» (1857) er fri for rettigheter.
let c, ut, paa = true, sangTimer, sangNr = 0, bakTimer, stoyBuf, omvei, utId = '';
try { utId = localStorage.getItem('jk-utgang') || ''; } catch {}
export const vekk = () => { try { c ||= new AudioContext(); if (!ut) { ut = c.createGain(); ut.gain.value = paa ? .5 : 0; ut.connect(c.destination); if (utId) rute(utId).catch(() => {}); } c.resume(); } catch {} };
// Hvilken høyttaler lyden går til. '' følger maskinen. Firefox kan ikke styre lydmotoren direkte, så der går lyden en omvei om et lydelement.
async function rute(id) {
  if (c.setSinkId) return c.setSinkId(id);
  omvei ||= (() => { const d = c.createMediaStreamDestination(), a = new Audio(); a.srcObject = d.stream; return { d, a }; })();
  await omvei.a.setSinkId(id); await omvei.a.play(); ut.disconnect(); ut.connect(id ? omvei.d : c.destination);
}
export const valgtUtgang = () => utId;
export async function utgang(id) { vekk(); await rute(id); utId = id; try { localStorage.setItem('jk-utgang', id); } catch {} }
export const bryter = () => { paa = !paa; if (ut) ut.gain.value = paa ? .5 : 0; return paa; };
const hz = n => 440 * 2 ** ((n - 69) / 12);
function klokke(n, t = 0, lengde = .9, styrke = .22, type = 'sine') {
  if (!c || c.state !== 'running') return;
  const s = c.currentTime + t;
  for (const [f, v] of [[1, 1], [2.76, .35], [5.4, .12]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = hz(n) * f;
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(styrke * v, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + lengde / f ** .5);
    o.connect(g).connect(ut); o.start(s); o.stop(s + lengde);
  }
}
const E = 76, D = 74, C = 72, F = 77, G = 79, g = 67;
const SANG = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, .5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, .5], [F, 1], [E, 1], [E, 1], [E, .5], [E, .5], [E, 1], [D, 1], [D, 1], [E, 1], [D, 2], [G, 2],
  [E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, .5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, .5], [F, 1], [E, 1], [E, 1], [E, .5], [E, .5], [G, 1], [G, 1], [F, 1], [D, 1], [C, 4]];
export function sang(spill) {
  clearTimeout(sangTimer); sangTimer = 0;
  if (!spill) return;
  let i = sangNr; // fortsetter der den slapp, så «Nissen snur seg» høres ut som én låt
  const neste = () => {
    const [n, l] = SANG[i % SANG.length], s = l * (spill === 'fort' ? .2 : .3);
    klokke(n, 0, 1.1, .1); if (l >= 1) klokke(n - 24, 0, .5, .08, 'triangle');
    if (++i % SANG.length === 0) i = 0; sangNr = i;
    sangTimer = setTimeout(neste, s * 1000 + (i ? 0 : 1500));
  };
  neste();
}
// Støy gjennom et filter blir til virvler, snø, vind og smell.
function stoy({ t = 0, l = .2, f = 1200, til = f, q = 1, v = .3, type = 'bandpass' } = {}) {
  if (!c || c.state !== 'running') return;
  if (!stoyBuf) { stoyBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = stoyBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const a = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), s = c.currentTime + t; a.buffer = stoyBuf; b.type = type; b.Q.value = q;
  b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(til, s + l); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + l);
  a.connect(b).connect(g).connect(ut); a.start(s, Math.random()); a.stop(s + l);
}
function glid(fra, til, { t = 0, l = .4, v = .25, type = 'triangle' } = {}) {
  if (!c || c.state !== 'running') return;
  const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(hz(fra), s); o.frequency.exponentialRampToValueAtTime(hz(til), s + l);
  g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + l); o.connect(g).connect(ut); o.start(s); o.stop(s + l);
}
// Lav tenkemusikk som går fortere jo mindre tid det er igjen. rest() gir andelen tid som er igjen, 1 til 0.
export function tenk(rest) {
  clearTimeout(bakTimer); if (!rest) return;
  const M = [45, 0, 57, 60, 45, 64, 57, 0, 41, 0, 53, 57, 43, 62, 55, 59]; let i = 0;
  const neste = () => { const u = rest(), n = M[i++ % M.length]; if (n) klokke(n, 0, .35, .07, 'triangle'); if (u < .3) glid(36, 24, { l: .12, v: .22, type: 'sine' }); bakTimer = setTimeout(neste, 150 + 170 * u); };
  neste();
}
export const lyd = {
  klokke, stoy, glid, // byggeklosser for lekene
  buss: () => c?.state === 'running' ? { c, ut } : null, // for leker som bygger egne instrumenter: AudioContext og hovedutgangen (følger lydknappen)
  virvel: s => { const n = Math.round(s * 22); for (let i = 0; i < n; i++) stoy({ t: i / 22, l: .07, f: 260 + i * 6, v: .10 + .28 * (i / n) ** 2, q: .8 }); },
  smell: () => { stoy({ l: .9, f: 5200, til: 300, v: .32, type: 'lowpass' }); glid(48, 24, { l: .5, v: .5, type: 'sine' }); },
  stas: i => [0, 4, 7, 12].forEach((d, k) => klokke(76 + Math.min(i, 7) * 2 + d, k * .05, .7, .15)),
  gull: () => { for (let i = 0; i < 14; i++) klokke(72 + [0, 4, 7, 11, 12, 16, 19][i % 7] + (i > 6 ? 12 : 0), i * .045, .9, .11); stoy({ l: 1, f: 3000, til: 9000, v: .12 }); },
  kull: () => { glid(60, 30, { l: 1.1, v: .32, type: 'sawtooth' }); glid(54, 26, { t: .06, l: 1.2, v: .28, type: 'sawtooth' }); stoy({ l: 1.3, f: 2400, til: 90, v: .5, type: 'lowpass' }); },
  alarm: () => { for (let i = 0; i < 4; i++) { glid(76, 83, { t: i * .3, l: .16, v: .16, type: 'square' }); glid(83, 76, { t: i * .3 + .15, l: .16, v: .16, type: 'square' }); } },
  stopp: () => { glid(82, 70, { l: .35, v: .3, type: 'square' }); stoy({ l: .3, f: 4000, til: 400, v: .3 }); },
  lur: () => glid(70, 76, { l: .16, v: .12 }),
  tatt: () => { glid(64, 40, { l: .45, v: .26, type: 'sawtooth' }); stoy({ l: .25, f: 900, v: .3 }); },
  mal: () => [79, 84, 88].forEach((n, i) => klokke(n, i * .06, .6, .18)),
  kast: () => stoy({ l: .3, f: 500, til: 2600, v: .16, q: 2 }),
  splatt: () => { stoy({ l: .22, f: 1500, til: 180, v: .5, type: 'lowpass' }); glid(50, 34, { l: .14, v: .3, type: 'sine' }); },
  tone: n => klokke([72, 76, 79, 84][n], 0, .8, .26),
  trom: () => klokke(100, 0, .05, .05),
  inn: () => { klokke(79); klokke(84, .1); },
  svar: () => klokke(88, 0, .3, .1),
  tikk: () => klokke(96, 0, .12, .16),
  runde: () => [g, C, E, G, 84].forEach((n, i) => klokke(n, i * .11, 1.2, .2)),
  fasit: () => [C, E, G].forEach((n, i) => klokke(n, i * .07, 1.4, .18)),
  seier: () => [C, C, C, E, G, E, G, 84].forEach((n, i) => klokke(n, [0, .15, .3, .45, .7, .95, 1.1, 1.25][i], 1.8, .24)),
};
