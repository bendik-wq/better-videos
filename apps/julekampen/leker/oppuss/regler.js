// Tall og regnestykker som server, mobil, TV og roboter deler.
import { TING, LOPPE, passer } from './ting.js';
export const RIV = 9000, INN = 38000, STEM = 12000, KRONER = 1000, RIVKR = 200, ROM_B = 6.4, ROM_H = 4.2, ROM_D = 3.4, VEGG = .3;
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Huset: antall rom i bredden og høyden
export const rutenett = n => n <= 2 ? [2, 1] : n <= 3 ? [3, 1] : n <= 4 ? [2, 2] : n <= 6 ? [3, 2] : n <= 9 ? [3, 3] : n <= 12 ? [4, 3] : n <= 15 ? [5, 3] : n <= 18 ? [6, 3] : n <= 24 ? [6, 4] : n <= 28 ? [7, 4] : n <= 35 ? [7, 5] : [8, 5];
// Hvor rom nummer i ligger: nederste etasje først. Er toppen ikke full, står rommene midt i, og rutene ved siden av er pene fasader.
export function rute(i, n) { const [kol, rad] = rutenett(n), r = Math.floor(i / kol), full = Math.min(kol, n - r * kol), foer = Math.floor((kol - full) / 2); return [i % kol + foer, r, kol, rad]; }
// Festen: så mange rom om gangen, så mange ganger, og ms på hver
export function plan(n) { const [kol] = rutenett(n), b = n <= 9 ? 1 : kol >= 7 ? 4 : kol >= 6 ? 3 : 2, grupper = []; for (let r = 0; r * kol < n; r++) { const rad = Array.from({ length: Math.min(kol, n - r * kol) }, (_, i) => r * kol + i), l = []; for (let i = 0; i < rad.length; i += b) l.push(rad.slice(i, i + b)); if (r % 2) l.reverse(); grupper.push(...l); } return { grupper, per: Math.round(klem(33600 / grupper.length, 2300, 3700)) }; }

// Rommet er [sju ting eller -1], loppefunn og skrot fra naboen. Nissen ser på stil, hvor ferdig det er, og hvor dyrt det ser ut.
export function megler(v, loppe, krangel, tema) {
  const har = v.map((id, g) => [id, g]).filter(q => q[0] >= 0), match = har.filter(q => passer(q[0], tema)).length / 7, fyll = har.length / 7, ulike = new Set(har.map(q => q[0])).size, vill = ulike >= 6 && match < .5, pris = har.reduce((a, [id, g]) => a + TING[g][id][1], 0);
  const stil = Math.max(match, vill ? .72 : 0), luks = klem(pris / 1100), pluss = loppe.reduce((a, i) => a + LOPPE[i][2], 0) / 100, verdi = har.length || loppe.length ? klem(.05 + .47 * stil + .24 * fyll + .22 * luks + pluss - krangel.length * .07) : 0;
  const S = krangel.length ? ['Den hagenissen er ikke i slekt med meg.', 'Fine kjegler. Er det veiarbeid her?', 'Elgen i badekaret følger med på kjøpet.', 'Litt lukt må man regne med.'][krangel.at(-1)] : loppe.includes(4) ? 'Do midt i rommet? Så praktisk!' : loppe.includes(3) ? 'Geita følger med på kjøpet.' : loppe.includes(6) ? 'Dinosauren er visst snill.' : vill ? 'For en modig miks! Jeg elsker kaos.' : match >= .99 ? 'Helt perfekt stil! Jeg får tårer i skjegget.' : match >= .7 ? 'Rett i stilen, dette selger!' : !har.length ? 'Luftig. Veldig, veldig luftig.' : fyll < .6 ? 'Minimalistisk, kalles det visst.' : luks > .85 ? 'Ren luksus! Hvem vant i lotto?' : loppe.includes(1) ? 'Boblebad! Nå snakker vi.' : 'Sjarmerende, med potensial.';
  return { verdi: Math.round(verdi * 1000) / 1000, match, fyll, luks, vill, ord: S };
}
export const millioner = v => { const n = Math.round((.3 + Math.pow(v, 1.4) * 9.4) * 10) / 10; return String(n).replace('.', ',') + (n >= 2 ? ' millioner' : ' million'); };
export const eie = navn => /[sxz]$/i.test(navn) ? navn + '’' : navn + 's';
// Stemmene teller 60 prosent, megleren 40
export const poeng = (st, flest, verdi, best) => Math.round(100 + 1000 * (.6 * (flest ? st / flest : 0) + .4 * (best ? Math.pow(verdi / best, 1.6) : 0)));
