// Reglene for én duell, som rene funksjoner. Serveren, Kullnissen og prøverobotene regner med nøyaktig det samme.
export const LAD = 1, KAST = 2, DUKK = 3; // de tre valgene
export const TID = { intro: [4400, 6200], forste: [3600, 3000], velg: 2600, fly: 480, naer: 1950, ekstra: 1250, pust: 1800, slutt: [2500, 1500], laas: 1100, sist: 2600, doblestopp: 1300 }; // millisekunder: presentasjonen, det første byttet og resten, fra låst valg til treff (og i saktefilm), ekstra tid ved saktefilm, jubel, oppgjør, og trekkduellen: låst i starten og ventetid etter «KAST!»
export const MAKS = 3, TREFF = 2, BYTTER = 8, KNAER = 2, STORM = 4; // baller som gir kjempeball, treff som vinner, bytter i en duell, dukk på rad før knærne er kalde, og byttet der snøstormen begynner
// En side: b = snøballer, tr = treff man har fått inn, d = ganger man har dukket på rad
export const nySide = () => ({ b: 1, tr: 0, d: 0 });
export const lov = (s, v) => v === LAD || (v === KAST && s.b > 0) || (v === DUKK && s.d < KNAER);
// Hva som skjer når begge gjør sitt samtidig. a og b er sidene før byttet, og ingen av dem endres her.
// ut: 0 ingenting, 1 a treffer, 2 b treffer, 3 ballene krasjer i lufta, 4 a kaster i borgen til b, 5 b kaster i borgen til a
// k: kjempeball fra a (1), fra b (2) eller begge (3). En kjempeball treffer alltid. Bare en annen kjempeball kan stoppe den.
export function bytt(a, b, va, vb, storm) {
  const ka = va === KAST && a.b >= MAKS, kb = vb === KAST && b.b >= MAKS;
  let ut = 0;
  if (va === KAST && vb === KAST) ut = ka === kb ? 3 : ka ? 1 : 2;
  else if (va === KAST) ut = vb === LAD || ka ? 1 : 4;
  else if (vb === KAST) ut = va === LAD || kb ? 2 : 5;
  // Den som blir truffet, får en ball av snøen den står i. I snøstormen gir lading to.
  const ny = (s, v, kjempe, traff, truffet) => ({ b: Math.min(MAKS, Math.max(0, s.b - (v === KAST ? (kjempe ? MAKS : 1) : 0) + (v === LAD ? (storm ? 2 : 1) : truffet ? 1 : 0))), tr: s.tr + (traff ? 1 : 0), d: v === DUKK ? s.d + 1 : 0 });
  return { ut, k: (ka ? 1 : 0) + (kb ? 2 : 0), a: ny(a, va, ka, ut === 1, ut === 2), b: ny(b, vb, kb, ut === 2, ut === 1) };
}
// Kullnissen er sterk i armen og svak i hodet: han lader for mye og blir ivrig når han har ball.
export function kullvalg(meg, deg, rnd) {
  const r = rnd(), dukk = lov(meg, DUKK);
  if (!meg.b) return r < .8 || !dukk ? LAD : DUKK;
  if (meg.b >= MAKS) return r < .75 ? KAST : LAD;
  return r < .56 ? LAD : r < .85 || !dukk ? KAST : DUKK;
}
// Parene i en runde. rekke er pid-ene fra først til sist på poengtavla, og null betyr Kullnissen.
export function naboer(rekke) { const ut = []; for (let i = 0; i < rekke.length; i += 2) ut.push([rekke[i], rekke[i + 1] ?? null]); return ut; }
export function toppMotBunn(rekke, forrige = []) { // forrige: parene fra første runde, for ingen skal møte samme motstander to ganger når det kan unngås
  const n = rekke.length, ut = []; for (let i = 0; i < n >> 1; i++) ut.push([rekke[i], rekke[n - 1 - i]]); if (n % 2) ut.push([rekke[n >> 1], null]);
  const mott = (a, b) => forrige.some(([c, d]) => (a === c && b === d) || (a === d && b === c)), feil = () => ut.filter(([a, b]) => mott(a, b)).length;
  for (let i = 0, f = feil(); f && i < ut.length; i++) if (mott(...ut[i])) for (let avst = 1; avst < ut.length && mott(...ut[i]); avst++) for (const j of [i + avst, i - avst]) for (const [x, y] of [[1, 1], [0, 0], [0, 1], [1, 0]]) {
    if (!ut[j]) continue; const bytte = () => { [ut[i][x], ut[j][y]] = [ut[j][y], ut[i][x]]; }; bytte(); // bytt motstander med det nærmeste paret der det hjelper
    const g = feil(); if (g < f && !(ut[i][0] === null && ut[i][1] === null)) { f = g; break; } bytte();
  }
  return ut.map(([a, b]) => a === null ? [b, a] : [a, b]);
}
