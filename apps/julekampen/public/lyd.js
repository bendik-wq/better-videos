// All lyd lages her og nå med Web Audio. «Jingle Bells» (1857) er fri for rettigheter.
let c, ut, paa = true, sangTimer;
export const vekk = () => { try { c ||= new AudioContext(); if (!ut) { ut = c.createGain(); ut.gain.value = paa ? .5 : 0; ut.connect(c.destination); } c.resume(); } catch {} };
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
  let i = 0;
  const neste = () => {
    const [n, l] = SANG[i % SANG.length], s = l * .3;
    klokke(n, 0, 1.1, .1); if (l >= 1) klokke(n - 24, 0, .5, .08, 'triangle');
    if (++i % SANG.length === 0) i = 0;
    sangTimer = setTimeout(neste, s * 1000 + (i ? 0 : 1500));
  };
  neste();
}
export const lyd = {
  inn: () => { klokke(79); klokke(84, .1); },
  svar: () => klokke(88, 0, .3, .1),
  tikk: () => klokke(96, 0, .12, .16),
  runde: () => [g, C, E, G, 84].forEach((n, i) => klokke(n, i * .11, 1.2, .2)),
  fasit: () => [C, E, G].forEach((n, i) => klokke(n, i * .07, 1.4, .18)),
  seier: () => [C, C, C, E, G, E, G, 84].forEach((n, i) => klokke(n, [0, .15, .3, .45, .7, .95, 1.1, 1.25][i], 1.8, .24)),
};
