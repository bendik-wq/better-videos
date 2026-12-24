// Tallene og reglene som server, mobil og TV deler: maten, magen, den grønne stripa og høydene.
const { sin, cos, min, max, abs, PI } = Math, TAU = PI * 2;
export const klem = (x, a = 0, b = 1) => min(b, max(a, x)), glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const ADOPSJON = 15000, FOR = 17000, KLAR = 4400, PROMP = 24000, SLUTT = 2400; // ms

// --- Maten. Tallet på maten er hvor mye gass den gir akkurat nå. Det du nettopp har spist, gir nesten ingenting, og så vokser tallet igjen ---
export const MAT = [ // maks: høyeste tall. vekst: så mye tallet vokser for hver bit av noe annet. promp: fargen på prompen
  { id: 'bonner', navn: 'Bønner', maks: 6, vekst: 1, farge: '#a8432c', promp: '#9ed84a' },
  { id: 'surkal', navn: 'Surkål', maks: 5, vekst: 1, farge: '#cfe08a', promp: '#d8ec6a' },
  { id: 'brus', navn: 'Brus', maks: 4, vekst: 2, farge: '#ff8a2a', promp: '#ffb35a' },
  { id: 'egg', navn: 'Egg', maks: 5, vekst: 1, farge: '#fff3dc', promp: '#ffe05a' },
  { id: 'ribbe', navn: 'Ribbefett', maks: 4, vekst: 2, farge: '#e09a3c', promp: '#ffc56a' },
  { id: 'lutefisk', navn: 'Lutefisk', maks: 8, vekst: 1, farge: '#d6ecf2', promp: '#9be8d0' },
];
export const FULL = 150, STARTGASS = 15, TAK = 2 * FULL, OVER = 17, GULLVERDI = 16, GULLTID = 3000, GULLNAAR = [4800, 10600]; // FULL er 100 %. OVER: gassen i hver bit etter at magen er full
export const startverdier = () => MAT.map(m => m.maks - 1);
// Én bit: gir [ny gass, nye tall, var magen full?]
export function bit(g, v, i, gull) { const over = g >= FULL, n = gull ? GULLVERDI : over ? OVER : v[i]; return [min(TAK, g + n), v.map((x, j) => j === i ? 1 : min(MAT[j].maks, x + MAT[j].vekst)), over && !gull]; }
export const fare = biter => min(.6, .05 * (biter + 1)); // sjansen for at neste bit får dyret til å smelle
export const prosent = g => Math.round(g / FULL * 100);

// --- Prompen ---
export const HALV = .115, MYK = .15, DUETT = 3000, TAP = .07, IMMUN = 3600, TREFFTAK = 4, SKYER = 2; // HALV: halve bredden på stripa. MYK: så langt utenfor man fortsatt får litt
// Midten av den grønne stripa. Hvert dyr har sin egen mage (fro), og den glir rolig opp og ned
export const stripa = (fro, ft) => .5 + .19 * sin(ft / 13500 * TAU + fro) + .07 * sin(ft / 6300 * TAU + fro * 2.7);
export const inni = (o, b) => { const d = abs(o - b); return d < HALV ? 1 - .3 * (d / HALV) ** 2 : .7 * klem(1 - (d - HALV) / MYK); }; // midt i stripa er aller best

// --- Høyden. s er hvor langt man har kommet (0 er bakken, 1 er månen), og meter(s) er tallet som vises ---
export const MIL = [{ navn: 'Bakken', s: 0, m: 0 }, { navn: 'Juletreet', forbi: 'juletreet', s: .1, m: 10 }, { navn: 'Skyene', forbi: 'skyene', s: .3, m: 2000 }, { navn: 'Nordlyset', forbi: 'nordlyset', s: .5, m: 100e3 }, { navn: 'Romstasjonen', forbi: 'romstasjonen', s: .72, m: 400e3 }, { navn: 'Månen', forbi: 'månen', s: 1, m: 384.4e6 }];
export function meter(s) { if (s <= .1) return s * 100; for (let i = 2; i < MIL.length; i++) if (s <= MIL[i].s) { const a = MIL[i - 1], b = MIL[i]; return a.m * (b.m / a.m) ** ((s - a.s) / (b.s - a.s)); } return 384.4e6 * 10 ** ((s - 1) * 1.2); }
const tall = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
export const hoydetekst = s => { const m = meter(s); return m < 1000 ? `${tall(m)} m` : m < 10000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${tall(m / 1000 >= 1e4 ? Math.round(m / 1e5) * 100 : m / 1000)} km`; };
export const trinn = s => { let i = 0; while (i < MIL.length - 1 && s >= MIL[i + 1].s) i++; return i; };
export const poeng = (s, med) => Math.min(1400, Math.round((med ? 100 : 40) + 940 * s ** 1.25));

// --- Plassene på TV-en, like i 2D og 3D ---
// Kolonner i to eller tre dybder. Gir [{ x: -1..1, rad }] og hvor mange det er i bredden
export function plasser(n) { const rader = n <= 4 ? 1 : n <= 26 ? 2 : 3, per = Math.ceil(n / rader); return { rader, per, sted: Array.from({ length: n }, (_, i) => { const rad = i % rader, k = i / rader | 0; return { rad, x: per < 2 ? 0 : (k + (rad % 2 ? .5 : 0) - (per - 1 + (rader > 1 ? .5 : 0)) / 2) / ((per - 1 + (rader > 1 ? .5 : 0)) / 2) }; }) }; }
// Bildet følger lederen, som ligger øverst, og avstanden ned til de andre krympes så alle alltid er med. HY er høyden på hele turen i enheter.
export const HY = 150, OPPE = 4.4, SPENN = 5.5;
export function bildefelt(liste) { const topp = max(0, ...liste), spenn = liste.length ? (topp - min(...liste)) * HY : 0; return { topp, rull: max(0, topp * HY - OPPE), k: spenn > SPENN ? SPENN / spenn : 1 }; }
export const feltY = (B, s) => min(OPPE, B.topp * HY) - (B.topp - s) * HY * B.k;

// Fargene på himmelen etter hvor høyt man er: [s, øverst, nederst]. Brukes på mobilen og i 2D
const HIMMEL = [[0, [24, 34, 92], [78, 96, 178]], [.3, [48, 84, 172], [146, 188, 240]], [.5, [10, 34, 70], [34, 140, 118]], [.72, [10, 12, 48], [44, 44, 128]], [1, [8, 5, 28], [52, 24, 96]], [99, [8, 5, 28], [52, 24, 96]]];
export const himmel = s => { let i = 0; s = max(0, s); while (s > HIMMEL[i + 1][0]) i++; const a = HIMMEL[i], b = HIMMEL[i + 1], u = klem((s - a[0]) / (b[0] - a[0])); return [1, 2].map(j => `rgb(${a[j].map((x, n) => Math.round(x + (b[j][n] - x) * u))})`); };
