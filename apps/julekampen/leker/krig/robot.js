// Robotene i Snøkrigen har hver sin personlighet: den fredelige, den grådige og svikeren. De ser det samme som mobilen viser, og ikke mer.
import { naboer, antallLand } from './kart.js';
import { mulige, nabospillere, R } from './regler.js';
export const TYPER = ['graadig', 'fredelig', 'sviker'];
// K er kartet, p er meg, minne er det roboten husker: { venner: { p: antall ganger vi har hatt fred }, storm: brukt? }
export function robotordre(K, p, type, { flink = .8, minne = {}, rnd = Math.random, r = 0, storm = true } = {}) {
  const nb = naboer(K.hex), land = antallLand(K.e, K.bo.length), topp = Math.max(...land), M = mulige(K, p, nb), nabo = nabospillere(K, p, nb), venner = minne.venner ||= {}, sum = x => x.reduce((a, b) => a + b, 0);
  if (!M.length) return { k: 'mur', h: K.bo[p] }; if (rnd() > flink + .2) { const x = rnd(); return x < .6 || !nabo.length ? { k: 'angrip', h: M[Math.floor(rnd() * M.length)].h } : x < .8 ? { k: 'fred', p: nabo[Math.floor(rnd() * nabo.length)] } : { k: 'mur', h: K.bo[p] < 0 ? 0 : K.bo[p] }; }
  const verdi = m => { const o = K.e[m.h], d = K.s[m.h], over = m.n - d; let v = Math.min(over, 6) * .6 + (K.sk.includes(m.h) ? 3.2 : 0) + (o >= 0 ? .6 : 1.2) + (o >= 0 && land[o] === topp ? 1.2 : 0) + (o >= 0 && K.bo[o] === m.h ? .5 : 0); if (over <= 0) v -= 6; else if (over <= 2 && o >= 0) v -= 1.2; if (o >= 0 && venner[o]) v += type === 'sviker' ? 3.5 : -1.5 * venner[o]; return v + rnd() * 1.5; };
  const best = M.map(m => [verdi(m), m]).sort((a, b) => b[0] - a[0])[0], m = best[1], over = m.n - K.s[m.h], trygg = over > 0;
  // Den største trusselen: hvor mye sterkere er naboene enn rutene mine?
  const mine = K.e.map((q, i) => q === p ? i : -1).filter(i => i >= 0), fare = mine.map(h => { const f = {}; for (const j of nb[h]) if (K.e[j] >= 0 && K.e[j] !== p) f[K.e[j]] = (f[K.e[j]] || 0) + K.s[j]; return [Math.max(0, ...Object.values(f)) - K.s[h] + (K.sk.includes(h) ? 1 : 0), h]; }).sort((a, b) => b[0] - a[0])[0];
  const venn = nabo.slice().sort((a, b) => (venner[b] || 0) - (venner[a] || 0) + (rnd() - .5) * 1.6)[0], vilStorm = storm && r >= 2 && rnd() < (over <= 0 ? .55 : .12);
  if (type === 'fredelig') { if (best[0] > 3.4 && trygg && rnd() < .55) return { k: 'angrip', h: m.h }; if (nabo.length && rnd() < .7) return { k: 'fred', p: venn }; if (fare && fare[0] > 0 && rnd() < .7) return { k: 'mur', h: fare[1] }; return trygg ? { k: 'angrip', h: m.h } : { k: 'mur', h: fare ? fare[1] : 0 }; }
  if (type === 'sviker') { const klem = M.filter(q => venner[K.e[q.h]] && q.n * R.svik > K.s[q.h] + 1).sort((a, b) => verdi(b) - verdi(a))[0]; if (klem && rnd() < .7) return { k: 'angrip', h: klem.h }; if (nabo.length && !Object.keys(venner).length && rnd() < .55) return { k: 'fred', p: venn }; }
  if (trygg || vilStorm) return { k: 'angrip', h: m.h, storm: vilStorm }; return fare && fare[0] > 1 && rnd() < .6 ? { k: 'mur', h: fare[1] } : nabo.length && rnd() < .5 ? { k: 'fred', p: venn } : { k: 'mur', h: mine.length ? mine.sort((a, b) => K.s[b] - K.s[a])[0] : 0 };
}
export const husk = (minne, p, fred) => { const v = minne.venner ||= {}; for (const [a, b] of fred) if (a === p || b === p) { const q = a === p ? b : a; v[q] = (v[q] || 0) + 1; } };
