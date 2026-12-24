// Reglene i Snøkrigen. Rene funksjoner: kart og ordrer inn, nytt kart og en liste over det som skjedde ut. Server, roboter og prøver bruker de samme.
// Kartet K: { hex, e: eier per rute (-1 er ingen), s: soldater per rute, sk: ruter med skatt, bo: slottet til hver spiller (under 0 er pirat, og -1 - bo er ruta der slottet lå), skip: mannskapet til piratene }
// En ordre er { k: 'angrip', h, storm } { k: 'mur', h } { k: 'fred', p } eller null.
import { MAKS, RAD, kyst, naboer, sted, antallLand, toppene } from './kart.js';
export const R = { mur: 3, murNye: 3, fred: 3, tilbud: 1, svik: 2, storm: 3, stjel: 100, kake: 100, skatt: 100, holdt: 50, mannskap: 6, hjemme: 1 };
const klem = (x, a, b) => Math.max(a, Math.min(b, x));

const k0 = (l, rnd) => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

// Øya: ruter innenfra og ut i en liten oval, så mange at alle får plass. Alle får et sammenhengende område ved kysten så langt det går.
export function lagBrett(n, rnd) {
  const mal = klem(4 * n, 19, 61), per = n <= 3 ? 4 : n <= 15 ? 3 : n <= 26 ? 2 : 1, alle = [];
  for (let r = -8; r <= 8; r++) for (let q = -14; q <= 14; q++) { const [x, z] = sted([q, r]); alle.push([Math.round(((x / 1.28) ** 2 + z * z) * 1e4), q, r]); } alle.sort((a, b) => a[0] - b[0]);
  let nr = Math.min(mal, 61); while (nr > 19 && alle[nr][0] === alle[nr - 1][0]) nr--; const hex = alle.slice(0, nr).map(([, q, r]) => [q, r]), nb = naboer(hex), kant = kyst(nb), P = hex.map(sted), N = hex.length;
  const M = P.map(a => P.map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))), av = (i, j) => M[i][j]; let best = null;
  for (let f = 0; f < 60; f++) {
    // Slottene: spredt rundt kysten, og også inne på øya når det er mange
    const bo = [], v0 = rnd() * 6.283, ring = [...kant].sort((a, b) => Math.atan2(P[a][1], P[a][0]) - Math.atan2(P[b][1], P[b][0]));
    if (n <= ring.length * .62) { const start = Math.floor(v0 / 6.283 * ring.length); for (let i = 0; i < n; i++) bo.push(ring[(start + Math.round(i * ring.length / n)) % ring.length]); }
    else { const naer = Array(N).fill(99); let b = Math.floor(rnd() * N); for (;;) { bo.push(b); naer[b] = -1; for (let i = 0; i < N; i++) if (naer[i] >= 0) naer[i] = Math.min(naer[i], M[i][b]); if (bo.length >= n) break; let bd = -1; for (let i = 0; i < N; i++) if (naer[i] >= 0) { const d = naer[i] + rnd() * .5 + (nb[i].length < 6 ? .25 : 0); if (d > bd) { bd = d; b = i; } } } }
    if (new Set(bo).size < n) continue; const e = Array(N).fill(-1), har = bo.map(h => [h]); bo.forEach((h, p) => { e[h] = p; });
    // Med to ruter hver får alle en nabo: den som ikke finner noen, ber en annen om å flytte på seg
    if (per === 2) { const tatt = new Map(), slott = new Set(bo), finn = (p, sett) => { for (const j of k0(nb[bo[p]], rnd)) { if (slott.has(j) || sett.has(j)) continue; sett.add(j); if (!tatt.has(j) || finn(tatt.get(j), sett)) { tatt.set(j, p); return true; } } return false; }; bo.forEach((_, p) => finn(p, new Set())); for (const [j, p] of tatt) { e[j] = p; har[p].push(j); } }
    else for (let g = 1; g < per; g++) for (const p of bo.map((_, i) => i).sort((a, b) => har[a].length - har[b].length || rnd() - .5)) { let b = -1, bd = 1e9; for (const h of har[p]) for (const j of nb[h]) if (e[j] < 0) { const d = av(j, bo[p]) * 2 + nb[j].filter(q => e[q] < 0).length * .22 - nb[j].filter(q => e[q] === p).length * .5 + rnd() * .5; if (d < bd) { bd = d; b = j; } } if (b >= 0) { e[b] = p; har[p].push(b); } }
    const mangler = har.reduce((a, l) => a + per - l.length, 0), naer = Math.min(...bo.map((a, i) => Math.min(9, ...bo.filter((_, j) => j !== i).map(b => av(a, b))))), poeng = -mangler * 10 + naer; if (!best || poeng > best.poeng) best = { poeng, e, bo, har }; if (!mangler && f > 12) break;
  }
  const { e, bo, har } = best, s = Array(N).fill(0), fri = e.map((p, i) => p < 0 ? i : -1).filter(i => i >= 0).sort((a, b) => av(a, 0) - av(b, 0) + (rnd() - .5) * .8), sk = fri.slice(0, klem(Math.round(n * .45), 2, Math.max(2, Math.ceil(fri.length * .5))));
  har.forEach((l, p) => l.forEach((h, i) => { s[h] = i ? 3 : 4 + (per - l.length) * 3; })); for (const h of fri) s[h] = sk.includes(h) ? 4 : 1 + Math.floor(rnd() * 2);
  return { hex, e, s, sk, bo, skip: Array(n).fill(0) };
}
// Fargene deles ut så to naboer aldri ligner
export function delUtFarger(K, n, avstand) {
  const nb = naboer(K.hex), ved = Array.from({ length: n }, () => new Set()); K.e.forEach((p, i) => { if (p >= 0) for (const j of nb[i]) if (K.e[j] >= 0 && K.e[j] !== p) ved[p].add(K.e[j]); });
  const fa = Array(n).fill(-1), igjen = Array.from({ length: n }, (_, i) => i); for (const p of igjen.slice().sort((a, b) => ved[b].size - ved[a].size)) { let b = 0, bd = -1; igjen.forEach((f, i) => { const d = Math.min(9, ...[...ved[p]].filter(q => fa[q] >= 0).map(q => avstand(f, fa[q]))) - f * .001; if (d > bd) { bd = d; b = i; } }); fa[p] = igjen.splice(b, 1)[0]; } return fa;
}

// Hvilke ruter kan spiller p angripe, og med hvor mange soldater?
export function mulige(K, p, nb = naboer(K.hex)) {
  if (K.bo[p] < 0) return kyst(nb).filter(h => K.e[h] !== p).map(h => ({ h, n: K.skip[p], fra: [] }));
  const ut = new Map(); K.e.forEach((q, i) => { if (q === p) for (const j of nb[i]) if (K.e[j] !== p) { const o = ut.get(j) || { h: j, n: 0, fra: [] }; o.n += K.s[i] - R.hjemme; o.fra.push(i); ut.set(j, o); } }); return [...ut.values()];
}
export const nabospillere = (K, p, nb = naboer(K.hex)) => [...new Set(mulige(K, p, nb).map(m => K.e[m.h]).filter(q => q >= 0))];

// Oppgjøret for én runde. rnd() gir tall fra 0 til 1 og avgjør stormene og likt mot likt. siste: ingen nye soldater etter den siste runden.
export function avgjor(K, ordrer, rnd = Math.random, { siste = false } = {}) {
  const n = K.bo.length, nb = naboer(K.hex), e = [...K.e], s = [...K.s], bo = [...K.bo], skip = [...K.skip], po = Array(n).fill(0), land = antallLand(e, n), vil = (a, b) => ordrer[a]?.k === 'fred' && ordrer[a].p === b, pluss = (p, x) => { if (bo[p] < 0) { skip[p] = Math.min(15, skip[p] + x); return; } let r = x; for (const h of [bo[p], ...e.map((q, i) => q === p ? i : -1).filter(i => i >= 0 && i !== bo[p]).sort((a, b) => s[a] - s[b])]) { const g = Math.min(r, MAKS - s[h]); s[h] += g; r -= g; if (!r) break; } };
  const angrep = ordrer.map((o, p) => { if (o?.k !== 'angrip') return null; const m = mulige(K, p, nb).find(q => q.h === o.h); return m && { ...m, p, storm: 0, svik: K.e[o.h] >= 0 && vil(K.e[o.h], p) ? 1 : 0, vilStorm: !!o.storm }; });
  // Fred og murer kommer først
  const fred = [], tilbud = [], murer = [];
  ordrer.forEach((o, p) => {
    if (o?.k === 'fred' && o.p >= 0 && o.p < n && o.p !== p) { if (vil(o.p, p)) { if (p < o.p) { fred.push([p, o.p]); for (const q of [p, o.p]) { pluss(q, R.fred); po[q] += R.kake; } } } else { const sveket = angrep[o.p]?.svik && K.e[angrep[o.p].h] === p; if (!sveket) pluss(p, R.tilbud); tilbud.push([p, o.p, sveket ? 1 : 0]); } }
    if (o?.k === 'mur') { if (bo[p] < 0) pluss(p, R.murNye); else if (K.e[o.h] === p) { s[o.h] = Math.min(MAKS, s[o.h] + R.murNye); murer.push([p, o.h]); } }
  });
  // Alle kampene skjer samtidig: styrken er den alle hadde da ordren ble gitt
  const start = [...s], paa = new Map(); for (const a of angrep) if (a) { a.gang = 1; if (a.svik) a.gang *= R.svik; if (a.vilStorm) { a.storm = rnd() < .5 ? 1 : 2; a.gang *= a.storm === 1 ? R.storm : 0; } a.kraft = Math.round(a.n * a.gang); if (!paa.has(a.h)) paa.set(a.h, []); paa.get(a.h).push(a); }
  const falt = new Map(), slag = [], tap = new Map(), lett = (h, x) => tap.set(h, (tap.get(h) || 0) + x), gj = new Map();
  for (const [h, l] of paa) {
    const mur = murer.some(m => m[1] === h) ? 1 : 0, d = start[h] + (mur ? R.mur : 0), sum = l.reduce((a, q) => a + q.kraft, 0), eier = K.e[h]; l.sort((a, b) => b.kraft - a.kraft || land[a.p] - land[b.p] || a.p - b.p);
    const w = sum > d ? l[0] : null, b = { h, o: eier, d, m: mur, av: l.map(q => [q.p, q.kraft, q.fra, q.storm, q.svik]), w: w ? w.p : -1, ut: [], bo: [], g: w && K.sk.includes(h) ? 1 : 0 }; slag.push(b);
    for (const q of l) {
      if (q.svik) { po[q.p] += R.stjel; po[eier] -= R.stjel; }
      if (q.storm === 2) { for (const f of q.fra) lett(f, 99); if (!q.fra.length) skip[q.p] = 3; continue; }
      const alle = q.fra.length ? q.n + (R.hjemme ? q.fra.length : 0) : q.n, mist = sum ? klem(Math.round(d * q.kraft / sum / q.gang), 0, alle - q.fra.length) : 0;
      if (q === w) { const igjen = Math.max(1, alle - mist), inn = q.fra.length ? klem(Math.round(igjen / (q.fra.length + 1)) + (igjen > q.fra.length + 1 ? 1 : 0), 1, MAKS) : klem(igjen, 1, MAKS); falt.set(h, [q.p, inn]); fordel(q.fra, alle - Math.max(q.fra.length, igjen - inn)); if (b.g) po[q.p] += R.skatt; if (!q.fra.length) skip[q.p] = 0; }
      else { fordel(q.fra, mist); if (!q.fra.length) skip[q.p] = Math.max(4, skip[q.p] - 2); }
    }
    if (!w) { lett(h, Math.min(start[h] - 1, Math.floor(sum / 2))); if (mur && eier >= 0) { po[eier] += R.holdt; b.holdt = 1; } }
    function fordel(fra, x) { const igj = fra.map(f => start[f] - 1); while (x > 0 && igj.some(v => v > 0)) { let i = 0; igj.forEach((v, j) => { if (v > igj[i]) i = j; }); igj[i]--; x--; lett(fra[i], 1); } }
  }
  for (const [h, x] of tap) if (!falt.has(h)) s[h] = Math.max(1, s[h] - x); for (const [h, [p, x]] of falt) { e[h] = p; s[h] = x; }
  // Slottene flytter når landet under dem er tatt. Den som mister alt, blir pirat, og en pirat som tar land, bygger slott der
  for (let p = 0; p < n; p++) if (bo[p] < 0 ? e.includes(p) : e[bo[p]] !== p) { const mine = e.map((q, i) => q === p ? i : -1).filter(i => i >= 0).sort((a, b) => s[b] - s[a]); const fra = bo[p]; bo[p] = mine.length ? mine[0] : -1 - fra; if (bo[p] < 0) skip[p] = R.mannskap; const b = slag.find(q => q.h === (fra < 0 ? bo[p] : fra)); if (b) b.bo.push([p, bo[p]]); }
  const nevnt = new Set(); for (const b of slag) { for (const h of [b.h, ...b.av.flatMap(a => a[2])]) if (!nevnt.has(h) && (h === b.h || !paa.has(h))) { nevnt.add(h); if (e[h] !== K.e[h] || s[h] !== start[h]) b.ut.push([h, e[h], s[h]]); } }
  // Nye soldater: én for hver tredje rute og én ekstra til den minste. De stiller seg der det trengs mest
  const sk = K.sk.filter(h => !falt.has(h)), ny = new Map(), foer = [...s], L2 = antallLand(e, n); let nySkatt = -1;
  if (!siste) {
    const minst = Math.min(...L2); for (let p = 0; p < n; p++) { let x = Math.max(1, Math.floor(L2[p] / 3)) + (L2[p] === minst ? 1 : 0); if (bo[p] < 0) { skip[p] = Math.min(15, skip[p] + 2); continue; } const mine = e.map((q, i) => q === p ? i : -1).filter(i => i >= 0), utsatt = mine.filter(i => nb[i].some(j => e[j] !== p)); while (x-- > 0) { const l = (utsatt.length ? utsatt : mine).filter(i => s[i] < MAKS).sort((a, b) => s[a] - s[b]); if (!l.length) break; s[l[0]]++; ny.set(l[0], (ny.get(l[0]) || 0) + 1); } }
    // En ny skatt lander hos den som har mest land, så de andre får lyst til å gjøre noe med det
    const ledere = toppene(e, s, n), leder = ledere[Math.floor(rnd() * ledere.length)], egne = e.map((q, i) => q === leder && !sk.includes(i) && i !== bo[leder] && nb[i].some(j => e[j] !== leder) ? i : -1).filter(i => i >= 0); if (egne.length && !sk.some(h => e[h] === leder)) { nySkatt = egne[Math.floor(rnd() * egne.length)]; sk.push(nySkatt); }
  }
  return { K: { hex: K.hex, e, s, sk, bo, skip }, start, foer, fred, tilbud, murer, slag, ny: [...ny], nySkatt, po };
}

// Landpoengene: den med mest land får krona (flest soldater avgjør når det er likt), og resten får sin del
export const landpoeng = (land, konger) => { const topp = Math.max(1, ...land); return land.map((x, p) => 30 + Math.round(790 * (x / topp) ** 1.6 / 10) * 10 + (konger.includes(p) ? Math.round(200 / Math.sqrt(konger.length) / 10) * 10 : 0)); };

// Regien på TV-en. Høyst seks øyeblikk: freden, alle de små kampene på en gang, de største én og én til slutt, og de nye soldatene. a er start og v er lengde i ms.
export function lagPlan(res, K) {
  const pl = []; let u = 250; const legg = (q, v) => { pl.push({ a: u, v, ...q }); u += v; }, land = antallLand(K.e, K.bo.length), topp = Math.max(...land), ren = ({ holdt, ...b }) => holdt ? { ...b, ho: 1 } : b;
  if (res.fred.length || res.murer.length || res.tilbud.some(t => !t[2])) legg({ k: 'fred', fr: res.fred, mu: res.murer.map(m => m[1]), ti: res.tilbud.filter(t => !t[2]).map(t => t.slice(0, 2)), ny: forskjell(K.s, res.start) }, res.fred.length ? 2100 : res.murer.length ? 1400 : 900);
  const drama = b => b.av.reduce((a, q) => a + (q[4] ? 100 : 0) + (q[3] ? 45 : 0), 0) + (K.bo[b.o] === b.h ? 30 : 0) + (b.o >= 0 && land[b.o] === topp ? 22 : 0) + (b.g ? 24 : 0) + (b.av.length - 1) * 14 + (b.o >= 0 ? 12 : 0) + Math.min(18, b.av[0][1] + b.d) * .8, l = [...res.slag].sort((a, b) => drama(a) - drama(b));
  // Så mange av de største kampene får kameraet for seg selv, som det er tid til
  const lengde = b => b.av.some(q => q[4]) ? 3000 : b.av.some(q => q[3]) ? 2700 : 2000, tak = 9300 - u - (res.ny.length ? 1000 : 0); let naer = 0, brukt = 0; while (naer < l.length) { const v = lengde(l[l.length - 1 - naer]), rest = l.length - naer - 1; if (naer && brukt + v + (rest ? 2100 : 0) > tak) break; brukt += v; naer++; }
  const faa = l.slice(0, l.length - naer), store = l.slice(l.length - naer); if (faa.length) legg({ k: 'slag', n: 0, sl: faa.map(ren) }, 2100); for (const b of store) legg({ k: 'slag', n: 1, sl: [ren(b)] }, lengde(b));
  if (res.ny.length) legg({ k: 'nye', ny: res.ny, sk: res.K.sk, l: res.nySkatt }, 1000); return { pl, slutt: u + 250 };
}
const forskjell = (a, b) => a.map((x, i) => [i, b[i] - x]).filter(q => q[1] > 0);
