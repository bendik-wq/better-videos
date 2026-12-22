// Pakker ut kartet i data.js: grener, land, innsjøer og elver som [lengde, bredde] i grader. Samme kart på TV-en (3D og 2D) og på mobilen.
import { KART, ISO, ELVER } from './data.js';
export const ABC = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).filter(c => !"\\'`".includes(c)).join('');
export function leser(t) { let i = 0; const N = new Int8Array(128); for (let j = 0; j < ABC.length; j++) N[ABC.charCodeAt(j)] = j; const tall = () => { let v = 0, m = 1; for (;;) { const c = N[t.charCodeAt(i++)]; if (c < 46) return v + c * m; v += (c - 46) * m; m *= 46; } }; return { tall, sik: () => { const n = tall(); return n % 2 ? -(n + 1) / 2 : n / 2; }, get ferdig() { return i >= t.length; } }; }
let kart;
export function hentKart() {
  if (kart) return kart; const { tall, sik } = leser(KART), liste = f => Array.from({ length: tall() }, f), strek = () => { let x = 0, y = 0; return liste(() => [(x += sik()) / 200, (y += sik()) / 200]); };
  const grener = liste(strek), bruk = new Uint8Array(grener.length);
  const land = liste((_, i) => ({ iso: ISO.slice(i * 3, i * 3 + 3), farge: tall(), biter: liste(() => liste(() => liste(() => { const a = sik(); bruk[a < 0 ? ~a : a]++; return a; }))) }));
  const ring = r => { const ut = []; for (const a of r) { const g = grener[a < 0 ? ~a : a]; if (a < 0) for (let j = g.length - (ut.length ? 2 : 1); j >= 0; j--) ut.push(g[j]); else for (let j = ut.length ? 1 : 0; j < g.length; j++) ut.push(g[j]); } return ut; };
  for (const l of land) for (const b of l.biter) b.forEach((r, i) => { b[i] = ring(r); });
  for (const l of land) for (const b of l.biter) { let a = 180, c = 90, d = -180, e = -90; for (const [x, y] of b[0]) { if (x < a) a = x; if (x > d) d = x; if (y < c) c = y; if (y > e) e = y; } b.ramme = [a, c, d, e]; }
  kart = { land, kyst: grener.filter((_, i) => bruk[i] === 1), grenser: grener.filter((_, i) => bruk[i] > 1), sjoer: liste(strek), elver: liste(() => liste(strek)).map((l, i) => ({ navn: ELVER[i], l })) };
  kart.fjorder = liste(() => { const g = grener[tall()], fra = tall(); return g.slice(fra, fra + tall() + 1); }); land.find(l => l.iso === 'NOR').farge = 2; return kart; // fjorder: trange sund der stranda males blå
}
const inni = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
export const landPaa = (b, l) => hentKart().land.findIndex(q => q.biter.some(p => p.ramme[0] <= l && p.ramme[2] >= l && p.ramme[1] <= b && p.ramme[3] >= b && p.filter(r => inni(r, l, b)).length % 2 === 1));
// Leketøysfarger til landene, og flatekartet (Mercator, 0 til 1) som mobilen bruker.
export const FARGER = ['#f6b8a0', '#ffd98a', '#bfe09a', '#8fd6b4', '#e3b7e6', '#ffefb0', '#f7a9b8'];
export const flat = ([x, y]) => [(x + 180) / 360, .5 - Math.asinh(Math.tan(Math.max(-84, Math.min(84, y)) * Math.PI / 180)) / (2 * Math.PI)];
export const grad = (x, y) => [Math.atan(Math.sinh((.5 - y) * 2 * Math.PI)) * 180 / Math.PI, x * 360 - 180]; // tilbake til [bredde, lengde]
