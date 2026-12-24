// Det serveren, TV-en, mobilen og robotene må være enige om: brettet, fargene og hvordan kartet pakkes.
// Rutene er sekskanter med spissen mot kameraet. Avstanden mellom to naboer er 1, x går mot høyre og z mot kameraet.
export const RUNDER = 5;
export const T = { vis: 7000, forst: 15500, ordre: 12500, minst: 3400, naade: 1300, slutt: 1800 };
export const RAD = Math.sqrt(3) / 2, HJORNE = 1 / Math.sqrt(3), MAKS = 9;
export const sted = ([q, r]) => [q + r / 2, r * RAD];
const RETN = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
const husket = new Map();
export const naboer = hex => { const n = hex.length, h = husket.get(n); if (h && h.a === hex[n - 1].join() && h.b === hex[1].join()) return h.nb; const nb = finnNaboer(hex); husket.set(n, { a: hex[n - 1].join(), b: hex[1].join(), nb }); return nb; }; // øya har samme form hver gang den er like stor
const finnNaboer = hex => { const nr = new Map(hex.map(([q, r], i) => [q + ',' + r, i])); return hex.map(([q, r]) => RETN.map(([a, b]) => nr.get(q + a + ',' + (r + b))).filter(i => i !== undefined)); };
export const kyst = nb => nb.map((l, i) => l.length < 6 ? i : -1).filter(i => i >= 0);
export const kr = n => Math.round(n).toLocaleString('nb-NO');

// Fargene på landene, de tydeligste først. Ingen er hvite: hvitt er land som ingen eier.
export const FARGER = ['#e62f45', '#2f7df2', '#ffbf1f', '#23b05c', '#9a52ea', '#ff7a1a', '#ff78c4', '#12bfc4', '#9fdc2e', '#a5622e', '#8fc8ff', '#27409e', '#9c1740', '#ffd98c', '#0f7a55', '#c9a2ff', '#d8269f', '#7f8bb0', '#ff9d85', '#6b7a1c', '#5b2f94', '#8ff0c0', '#6e3a1c', '#0d6f8c'];
export const LYSE = [2, 6, 8, 10, 13, 15, 18, 21]; // disse trenger mørk tekst
export const farge = i => FARGER[i % FARGER.length];
export const blekk = i => LYSE.includes(i % FARGER.length) ? '#1c1430' : '#ffffff';

// Hvor ulike to farger er, 0 til 9 (4 er godt synlig fra sofaen)
export const ulik = (i, j) => { const f = n => [1, 3, 5].map(a => parseInt(farge(n).slice(a, a + 2), 16)), a = f(i), b = f(j); return Math.hypot((a[0] - b[0]) * 1.2, (a[1] - b[1]) * 1.6, a[2] - b[2]) / 50; };
// Skipet til en pirat ligger utenfor kysten der slottet sto. Gir stedet i samme mål som sted()
export const skipsted = (hex, bo) => { const P = hex.map(sted), a = Math.max(...P.map(p => Math.abs(p[0]))) + 1.15, b = Math.max(...P.map(p => Math.abs(p[1]))) + 1.05, [x, z] = P[-1 - bo] || [1, 0], v = Math.atan2(z / b, x / a || .001); return [Math.cos(v) * a, Math.sin(v) * b]; };

// Eierne pakkes som ett tegn per rute («.» er ingen), soldatene som ett siffer.
export const pakk = e => e.map(p => p < 0 ? '.' : String.fromCharCode(48 + p)).join('');
export const eiere = t => [...t].map(c => c === '.' ? -1 : c.charCodeAt(0) - 48);
export const tallene = t => [...t].map(Number);

// Kartet slik TV-en skal vise det akkurat nå. m er TV-meldingen, pluss er ms siden den kom, så bildet går jevnt mellom oppdateringene.
// Gir { e, s, sk, bo, i, q, u, p }: q er steget vi er i, u er ms siden det startet og p er hvor langt i kampen det er (0 til 1).
export const TREFF = .5; // så langt ut i et steg snøballene treffer og landet skifter eier
export function naa(m, pluss = 0) {
  const K = { e: eiere(m.e), s: tallene(m.s), sk: [...m.sk], bo: [...m.bo], i: -1, q: null, u: 0, p: 0 }; if (!m.pl) return K; const u = m.u + pluss;
  m.pl.forEach((q, i) => { if (u < q.a) return; K.i = i; K.q = q; K.u = u - q.a; K.p = Math.min(1, K.u / q.v); if (K.p < (q.k === 'slag' ? TREFF : .3)) return;
    for (const b of q.sl || []) { for (const [h, e, s] of b.ut) { K.e[h] = e; K.s[h] = s; } if (b.w >= 0) K.sk = K.sk.filter(h => h !== b.h); for (const [p, h] of b.bo) K.bo[p] = h; }
    for (const [h, n] of q.ny || []) K.s[h] = Math.min(MAKS, K.s[h] + n); if (q.sk) K.sk = q.sk; });
  return K;
}
export const antallLand = (e, n) => { const l = Array(n).fill(0); for (const p of e) if (p >= 0) l[p]++; return l; };
// Hvem leder? Flest land først, og flest soldater når det er likt. toppene gir den eller de som deler førsteplassen.
export const rangering = (e, s, n) => { const l = antallLand(e, n), m = Array(n).fill(0); e.forEach((p, h) => { if (p >= 0) m[p] += s[h]; }); return l.map((x, p) => ({ p, land: x, menn: m[p] })).sort((a, b) => b.land - a.land || b.menn - a.menn || a.p - b.p); };
export const toppene = (e, s, n) => { const r = rangering(e, s, n), t = r.filter(q => q.land && q.land === r[0].land && q.menn === r[0].menn); return t.map(q => q.p); };
