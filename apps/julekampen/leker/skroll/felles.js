// Skrollekongen: det serveren, mobilen og TV-en må regne likt på.
export const TID = 32, TURBO = 22e3, METER = 10, HJERTE = 50, SUPER = 5; // sekunder, ms, meter per video, meter per gullhjerte, doble dytt etter superflikk
// Høydene alle klatrer forbi: byggverk fra bakken, fjell over havet.
export const MERKER = [[20, 'juletreet'], [66, 'Oslo rådhus'], [93, 'Frihetsgudinnen'], [330, 'Eiffeltårnet'], [417, 'Holmenkollen'], [604, 'Preikestolen'], [1132, 'Trysilfjellet'], [1392, 'Stetind'], [1883, 'Gaustatoppen'], [2286, 'Snøhetta'], [2469, 'Galdhøpiggen'], [5895, 'Kilimanjaro'], [8849, 'Mount Everest']];
export const forbi = m => [...MERKER].reverse().find(x => x[0] <= m)?.[1] || '';

export const tilf = (fro, i) => { let x = Math.imul((fro + 1) ^ Math.imul(i + 1, 0x9E3779B1), 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
// Hva slags video er nummer i? v vanlig, g gullvideo, r reklame, k hypnosekatt, s superflikk.
// Tolv og tolv videoer har alltid det samme innholdet i ulik rekkefølge, så alle får like mye av alt. De første tolv kommer i en rekkefølge som lærer bort leken.
const ORDEN = ['gxrg', 'grgx', 'xgrg', 'gxgr', 'rgxg', 'grxg'];
export function slag(fro, i) {
  if (i < 1) return 'v'; const b = Math.floor((i - 1) / 12), j = (i - 1) % 12, d = Math.floor(j / 3); if (j % 3 !== (b ? (tilf(fro, b * 9 + d) < .5 ? 0 : 1) : 1)) return 'v';
  const t = b ? ORDEN[Math.floor(tilf(fro, b * 9 + 7) * ORDEN.length)][d] : 'gsrg'[d]; return t === 'x' ? (b % 2 ? 'k' : 's') : t;
}
// Ett dytt: fra video p.n til den neste. Gir meterne det var verdt.
export function dytt(p, fro, turbo) { let m = METER * (turbo ? 2 : 1); if (p.x) { m *= 2; p.x--; } if (slag(fro, p.n) === 's') p.x = SUPER; p.n++; p.m += m; return m; }
