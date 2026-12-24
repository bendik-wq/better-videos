// Reglene for husene i «Lavahuset»: klossene, prisene og hva lavaen gjør. Serveren, mobilen, TV-en og robotene bruker de samme.
// Et hus er fem søyler. En søyle er en liste nedenfra og opp med [kloss, varme], der varmen er hvor mange sekunder klossen har stekt i lavaen.
export const B = 5, H = 6, PENGER = 100, TOM = '.'.repeat(B * H), LOFT = .2;
export const BYGG = 34e3, BOMBE = 7e3, UT = 30, NYS = [0, 5, 10, 15, 20, 25], FLY = 1.5; // byggetid og bombevalg i ms, så sekunder: lengste utbrudd, når vulkanen nyser, og hvor lenge ei bombe flyr
export const KLOSS = { // taal: sekunder i lava før klossen ryker
  p: { navn: 'Pepperkake', pris: 2, taal: 2.4, tips: 'Billig og god, men smelter fort' },
  s: { navn: 'Snø', pris: 3, taal: 2.6, tips: 'Kjøler naboene til den smelter' },
  t: { navn: 'Tre', pris: 4, taal: 4.6, tips: 'Grei vegg, men tar fyr til slutt' },
  o: { navn: 'Påle', pris: 6, taal: 6.5, tips: 'Står den nederst, løfter den huset' },
  w: { navn: 'Voll', pris: 7, taal: 6.5, tips: 'Står den nederst, stopper den første bølgen' },
  m: { navn: 'Murstein', pris: 8, taal: 11, tips: 'Solid mur som tåler mye' },
  v: { navn: 'Vanntønne', pris: 9, taal: 3.5, tips: 'Sprekker én gang og kjøler huset' },
  j: { navn: 'Stål', pris: 15, taal: 22, tips: 'Tåler aller mest' },
};
export const HYLLE = Object.keys(KLOSS);
const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Mens folk bygger, er huset en tekst på 30 tegn: søyle for søyle nedenfra og opp, med punktum der det er tomt.
export const soyler = t => Array.from({ length: B }, (_, x) => [...t.slice(x * H, x * H + H)].filter(c => c !== '.'));
export const tekst = s => s.map(c => c.join('').padEnd(H, '.')).join('');
export const pris = t => [...t].reduce((a, c) => a + (KLOSS[c]?.pris || 0), 0);
// Gjør det mobilen sendte om til et lovlig hus, eller null. Klossene faller ned, og ingen får bruke mer enn de har.
export function lovlig(v) { if (typeof v !== 'string' || v.length !== B * H || [...v].some(c => c !== '.' && !HYLLE.includes(c))) return null; const t = tekst(soyler(v)); return pris(t) <= PENGER ? t : null; }
export const nyttHus = t => soyler(t).map(s => s.map(k => [k, 0]));

// Under utbruddet er hver kloss ett tegn med både slag og varme (0 til 5), så hele huset fortsatt er 30 tegn.
const ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const kode = c => c.map(s => s.map(([k, v]) => ALF[HYLLE.indexOf(k) * 6 + Math.min(5, Math.floor(v / KLOSS[k].taal * 6))]).join('').padEnd(H, '.')).join('');
export const les = t => Array.from({ length: B }, (_, x) => [...t.slice(x * H, x * H + H)].filter(c => c !== '.').map(c => { const i = ALF.indexOf(c), k = HYLLE[i / 6 | 0]; return [k, i % 6 / 6 * KLOSS[k].taal]; }));

// Hvor høyt lavaen står etter u sekunder, målt i klosser. Hvert nys gir en bølge.
export function niva(u) { if (u <= 0) return 0; let h = 6.4 * u / 28; for (const s of NYS) { const x = u - s; if (x > 0) h += .75 * (x < 1 ? x * x * (3 - 2 * x) : Math.exp((1 - x) / 1.5)); } return h; }
export const loft = c => LOFT * c.filter(s => s[0]?.[0] === 'o').length;
export const hoy = ([k, v]) => 1 - .24 * klem(v / KLOSS[k].taal) ** 2; // varme klosser synker sammen
export const hoyde = s => s.reduce((a, q) => a + hoy(q), 0);
export function nissen(c) { const h = c.map(hoyde); let b = 2; for (const x of [2, 1, 3, 0, 4]) if (h[x] > h[b] + .02) b = x; return [b, h[b]]; } // søyla figuren sitter på, og hvor høyt
export const ute = (hus, u) => niva(u) - loft(hus.c) >= nissen(hus.c)[1] - .04;

// Ett steg i utbruddet. hus: { c: søylene, frys: sekunder igjen av kjølingen }. kjol (0 til 1) er pumpa. Gir en liste over klossene som røk: [slag, søyle, plass].
export function steg(hus, u, dt, kjol = 0) {
  const { c } = hus, borte = [], l = loft(c), hV = niva(u) - l, hH = niva(u - 1.2) - l, h = c.map(hoyde), voll = u < NYS[1] && c.some(s => s[0]?.[0] === 'w'); // lavaen kommer fra venstre først
  if (hus.frys > 0) hus.frys = Math.max(0, hus.frys - dt);
  const styrke = voll || hus.frys > 0 ? 0 : dt * (1 - .2 * klem(kjol)), aapenV = c.map((_, x) => hV > Math.max(0, ...h.slice(0, x))), aapenH = c.map((_, x) => hH > Math.max(0, ...h.slice(x + 1))), plan = x => Math.max(aapenV[x] ? hV : 0, aapenH[x] ? hH : 0);
  if (styrke) for (let x = 0; x < B; x++) { let y = 0; for (let i = 0; i < c[x].length; i++) {
    const q = c[x][i], a = y, b = y + hoy(q), side = (nabo, n) => n > a ? klem((Math.min(b, n) - Math.max(a, nabo)) / (b - a)) : 0; y = b;
    let f = x === 0 ? side(0, hV) : side(h[x - 1], plan(x - 1)); f += .6 * (x === B - 1 ? side(0, hH) : side(h[x + 1], plan(x + 1))); if (i === c[x].length - 1 && plan(x) > b) f += .5; q[1] += f * styrke;
  } }
  c.forEach((s, x) => s.forEach((q, i) => { if (q[0] === 's') for (const [a, b] of [[x - 1, i], [x + 1, i], [x, i - 1], [x, i + 1]]) { const n = c[a]?.[b]; if (n && n[0] !== 's' && n[1] > 0) { const ta = Math.min(n[1], .3 * dt); n[1] -= ta; q[1] += ta * .42; } } }));
  for (let x = 0; x < B; x++) for (let i = c[x].length - 1; i >= 0; i--) if (c[x][i][1] >= KLOSS[c[x][i][0]].taal) brekk(hus, x, i, borte);
  return borte;
}
function brekk(hus, x, i, borte) {
  const { c } = hus, k = c[x][i][0], rundt = (alle, f) => { for (let a = x - 1; a <= x + 1; a++) for (let b = i - 1; b <= i + 1; b++) if ((a !== x || b !== i) && (alle || a === x || b === i) && c[a]?.[b]) f(c[a][b]); };
  if (k === 't') rundt(false, q => { q[1] += .7; }); if (k === 'v') { rundt(true, q => { q[1] *= .4; }); hus.frys = 1.5; } c[x].splice(i, 1); borte.push([k, x, i]);
}
// Lavabomba treffer taket der figuren sitter. Et sterkt tak tar imot, et svakt ryker. Gir søyla og klossene som røk.
export function bombe(hus, kraft = 5) {
  const { c } = hus, borte = [], [x] = nissen(c); let igjen = kraft;
  for (let n = 0; n < 2 && c[x].length && igjen > 0; n++) { const q = c[x][c[x].length - 1], plass = KLOSS[q[0]].taal - q[1]; if (igjen < plass) { q[1] += igjen; break; } igjen -= plass; brekk(hus, x, c[x].length - 1, borte); }
  return [x, borte];
}
