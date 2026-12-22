// Låta, notene og dømmingen. Server, TV, scene og mobil bruker nøyaktig det samme.
export const SLAG = 360, TAKT = SLAG * 4, START = 1300, TAKTER = 26, SLUTT = START + TAKTER * TAKT + 700; // 167 slag i minuttet
export const PERFEKT = 70, BRA = 160, NAER = 260; // ms unna streken
export const DEL = [2, 10, 18]; // taktene der verset, refrenget og det siste refrenget begynner
// Én streng per takt: slag:spor. Sporet følger melodien, så lyse toner ligger til høyre.
const NOTER = ['', '',
  '0:0 2:2', '0:0', '0:0 2:2', '0:1', '0:0 2:2 3:1', '0:0 2:1', '0:3 1:3 2:2 3:1', '0:2',
  '0:2 1:2 2:2', '0:1 1:1 2:1', '0:2 1:3 2:0', '0:2', '0:3 1:3 2:3', '0:3 1:2 2:2', '0:2 1:1 2:1 3:2', '0:1 2:3',
  '0:2 1:2 2:2 2:0', '0:1 1:1 2:1 2:3', '0:2 1:3 2:0 3.5:1', '0:2 2:0 2:3', '0:3 1:3 2:3 3.5:2', '0:3 1:2 2:2 3:1', '0:3 1:3 2:2 3:1', '0:0 0:3'];
export const lagNoter = speil => NOTER.flatMap((s, i) => s.split(' ').filter(Boolean).map(n => { const [b, l] = n.split(':'); return [Math.round(START + i * TAKT + b * SLAG), speil ? 3 - l : +l]; }));

// Hvilken note et trykk hører til. d er dommene så langt, ett tegn per note. Svaret er [nr, avvik] eller null.
export function finn(noter, d, spor, tid) {
  let b = -1, a = NAER; for (let i = 0; i < noter.length; i++) { const [t, l] = noter[i]; if (t < tid - NAER) continue; if (t > tid + NAER) break; if (l === spor && d[i] === '0' && Math.abs(tid - t) < a) { a = Math.abs(tid - t); b = i; } }
  return b < 0 ? null : [b, tid - noter[b][0]];
}
export const dom = avvik => { const a = Math.abs(avvik); return a <= PERFEKT ? 3 : a <= BRA ? 2 : 0; };
export const gang = kombo => kombo >= 30 ? 3 : kombo >= 10 ? 2 : 1;

// En jevn klokke som følger serverens m.t uten hopp. Meldinger kan bare komme for sent, aldri for tidlig, så de raskeste teller mest.
export function lagKlokke(start) {
  const naa = () => performance.now(); let av = start == null ? null : start - naa(), mal = av, mott = naa(), sist = mott, sene = 0;
  return {
    treff(t) { const n = naa(), o = t - n, d = av == null ? 1e9 : o - av; mott = n; if (Math.abs(d) > 150) { if (d > 150 || d < -1000 || ++sene > 5) { av = mal = o; sene = 0; } return; } sene = 0; mal += (o - mal) * (o > mal ? .5 : .05); },
    tid() { const n = naa(), m = Math.min(100, n - sist) * .06; sist = n; if (av == null) return 0; av += Math.max(-m, Math.min(m, mal - av)); return Math.min(n, mott + 700) + av; }, // står stille når serveren tier, for eksempel i pausen
    stille: () => naa() - mott > 600,
  };
}

// «Jingle Bells» (1857, fri for rettigheter), arrangert her. [slag fra start, tone, lengde i slag] og akkorder per takt.
const M = [[], [],
  [[0, 67], [1, 76], [2, 74], [3, 72]], [[0, 67, 3], [3, 67, .5], [3.5, 67, .5]], [[0, 67], [1, 76], [2, 74], [3, 72]], [[0, 69, 4]], [[0, 69], [1, 77], [2, 76], [3, 74]], [[0, 71, 4]], [[0, 79], [1, 79], [2, 77], [3, 74]], [[0, 76, 4]]];
const REF = [[[0, 76], [1, 76], [2, 76, 2]], [[0, 76], [1, 76], [2, 76, 2]], [[0, 76], [1, 79], [2, 72, 1.5], [3.5, 74, .5]], [[0, 76, 4]], [[0, 77], [1, 77], [2, 77, 1.5], [3.5, 77, .5]], [[0, 77], [1, 76], [2, 76], [3, 76, .5], [3.5, 76, .5]]];
export const MELODI = [...M, ...REF, [[0, 76], [1, 74], [2, 74], [3, 76]], [[0, 74, 2], [2, 79, 2]], ...REF, [[0, 79], [1, 79], [2, 77], [3, 74]], [[0, 72, 4]]];
export const AKKORD = [...'CGCCCFFGGC', ...'CCCCFCDG', ...'CCCCFCGC'];
export const TONER = { C: [48, 64, 67, 72], F: [41, 65, 69, 72], G: [43, 62, 67, 71], D: [50, 62, 66, 69] };
// Tegner formene (stjerne, hjerte, gran, snøkrystall) rett på en flate. svg kommer fra form() i delt.js.
export function lagForm(svg) { const d = [...svg.matchAll(/ d="([^"]+)"/g)].map(m => new Path2D(m[1])), strek = svg.includes('stroke-width'); return (c, x, y, s) => { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 100, s / 100); for (const p of d) if (strek) { c.lineWidth = 12; c.lineCap = 'round'; c.stroke(p); } else c.fill(p); c.restore(); }; }
export const FARGE = ['#e8455a', '#2f6fd6', '#1d8a5b', '#8a4bc4'], LYS = ['#ff8d9c', '#86b6ff', '#5fe0a4', '#cf9bff'];
