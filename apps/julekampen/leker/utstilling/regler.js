// Tallene som serveren, mobilen og TV-en må være enige om. x er stellet til ett dyr: [ren, pels, mat, glad], i prosent.
export const ADOPSJON = 15000, STELL = 34000, STENGT = 4500, PYNTTID = 9000, INN = 1500, SLUTT = 1500; // STENGT: så lenge før stellet er slutt, er det forbudt å kaste gjørme
export const VASK = 0, BORST = 1, MAT = 2, KOS = 3, REDSKAP = ['Vask', 'Børst', 'Mat', 'Kos'], BIT = 20; // BIT: hvor mange prosent én matbit metter
export const PYNT = [['solbriller', 'Solbriller'], ['sloyfe', 'Sløyfe'], ['boa', 'Fjærboa'], ['krone', 'Krone'], ['flosshatt', 'Flosshatt'], ['kjede', 'Gullkjede']];
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const matverdi = m => m <= 100 ? m : Math.max(20, 100 - (m - 100) * 1.5); // over 100 er dyret stappmett, og da ruller det mer enn det går
export const fint = x => (.32 * x[0] + .28 * x[1] + .2 * matverdi(x[2]) + .2 * x[3]) / 100; // 0 til 1
export const finAv = c => klem(c * 2.1 - 1.05, -1, 1); // tallet flokk.js og tegn2d.js kaller fin
export const trinn = c => c < .37 ? 0 : c < .64 ? 1 : c < .89 ? 2 : 3; // skitten, helt grei, nydelig, supersexy
export const DOM = ['Skitten!', 'Helt grei', 'Nydelig!', 'SUPERSEXY!'];
// Dommerne: Nissen er snill, Kullnissen gir aldri mer enn 8, og Snømannen elsker pynt ingen andre har. alene: 0 til 1
export function dommere(c, alene) { const s = klem((c - .16) / .82); return [Math.round(1 + 9 * s), Math.round(1 + 7 * s ** 1.2), Math.round(1 + 9 * (.76 * s + .24 * alene * klem(s * 1.7)))]; }
export const PER = 35, poeng = d => (d[0] + d[1] + d[2]) * PER; // 30 av 30 ville gitt 1050, men det får ingen
export const KAST = 40, KASTTAK = 160, HJERTE = 50, VINNER = 200; // et kast flytter 40 poeng, høyst 160 til sammen. Hjerte til vinneren gir 50 tilbake
// Rekkefølgen på catwalken: b dyr i bredden, g puljer og per millisekunder til hver
export function plan(n) { const b = n <= 8 ? 1 : n <= 16 ? 2 : n <= 27 ? 3 : 4, g = Math.max(1, Math.ceil(n / b)); return { b, g, per: Math.round(Math.min(6000, 34400 / g)) }; }
export const TALL = .56; // så langt ut i turen løfter dommerne tavlene
