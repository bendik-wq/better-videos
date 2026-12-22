// Tautrekking: to lag drar i hver sin ende av tauet, og det er takten som gir kraft. Først til to seire.
import { slag, naermest, INN, MAKS } from './takt.js';
const PAUSE = 4300, START = 2300, KRAFT = .62, BREMS = 2.3;
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), runde = x => Math.round(x * 1000) / 1000;
const median = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// Like sterke lag: antallet skiller høyst én, og snittet av poengene skal være så likt som mulig.
function delLag(k) {
  const l = k.stokk(k.pids), n = l.length, stor = Math.ceil(n / 2), P = p => k.spiller(p)?.poeng || 0, a = l.slice(0, stor), b = l.slice(stor), snitt = x => x.reduce((s, p) => s + P(p), 0) / (x.length || 1);
  for (let bedre = true, runder = 0; bedre && runder++ < 60;) {
    bedre = false; let best = Math.abs(snitt(a) - snitt(b)) - 1e-6, bytt; const sa = snitt(a), sb = snitt(b);
    a.forEach((p, i) => b.forEach((q, j) => { const d = P(q) - P(p), u = Math.abs(sa + d / a.length - sb + d / b.length); if (u < best) { best = u; bytt = [i, j]; } }));
    if (bytt) { const [i, j] = bytt; [a[i], b[j]] = [b[j], a[i]]; bedre = true; }
  }
  const snu = k.tilfeldig(2); return Object.fromEntries([...a.map(p => [p, snu]), ...b.map(p => [p, 1 - snu])]);
}
// Den som er borte eller har sluttet å trykke, teller lite, så lagvennene ikke straffes.
const vekt = (k, L, p, t) => !k.paa(p) ? 0 : t - Math.max(L.sp[p].sist, L.f + 2400) > 4500 ? .25 : 1;
const lagTall = (k, L, g, t) => { let v = 0, n = 0; for (const p of k.pids) if (L.lag[p] === g && L.sp[p]) { const w = vekt(k, L, p, t); v += w; if (w === 1) n++; } return [Math.max(1, v), n]; };
const presisjon = (L, p) => L.sp[p] ? klem(L.sp[p].sum / Math.max(1, L.slag), 0, 1) : 0;

export default {
  id: 'tau', navn: 'Tautrekking', regel: 'Trykk i takt med tromma, så drar du hardt. Trykker du utenom slaget, sklir du. Først til to seire!',
  tid: 60, fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 15, mobilHver: 3,
  start: k => ({ lag: delLag(k), d: 0, f: START, x: 0, v: 0, s: [0, 0], w: null, wt: 0, slag: 0, hb: {}, tak: [], sp: Object.fromEntries(k.pids.map(p => [p, { o: [60, 60, 60], off: 60, b: -1, bt: 0, sum: 0, r: 0, best: 0, sist: 0 }])) }),
  apent: L => ({ lag: L.lag }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object' || v.h !== 1 || L.w !== null) return;
    const s = slag(L.d), u = t - L.f, c = u - p.off; if (c < s[0] - 380 || c > s.at(-1) + 250) return;
    const j = naermest(L.d, c), g = L.lag[pid], ret = g ? 1 : -1, teller = j >= INN, d = j ? s[j] - s[j - 1] : s[1]; p.sist = t;
    if (j === p.b) { // to trykk på samme slag
      if (t - p.bt < 130) return; p.bt = t; p.r = 0; k.til(pid, { q: 0, n: 2, r: 0 }); if (teller) { L.v -= ret * KRAFT * .16 / lagTall(k, L, g, t)[0]; L.tak.push([pid, 0]); } return;
    }
    p.b = j; p.bt = t; const raa = u - s[j], e = c - s[j], a = Math.abs(e), grense = Math.min(180, d * .37);
    // Mobiler og nett henger etter, hver med sitt. Medianen av de siste trykkene er spillerens faste forsinkelse, og den skal ikke straffes.
    if (Math.abs(raa) < 300) { p.o.push(Math.round(raa)); if (p.o.length > 9) p.o.shift(); p.off = Math.round(klem(median(p.o), -150, 150)); }
    const q = a > grense ? 0 : a < 45 ? 1 : 1 - .7 * (a - 45) / (grense - 45); p.r = q ? p.r + 1 : 0; p.best = Math.max(p.best, p.r);
    k.til(pid, { q: runde(q), e: Math.round(e), r: p.r, ...(teller ? {} : { inn: 1 }) }); if (!teller) return;
    const [w, n] = lagTall(k, L, g, t), okt = 1 + .035 * (j - INN); p.sum = runde(p.sum + q); L.tak.push([pid, runde(q)]); L.v += ret * KRAFT * okt * (q || -.12) / w;
    if (q < .62) return; const h = L.hb[j] ||= [0, 0, 0, 0], nok = Math.max(Math.min(n, 2), Math.ceil(n / 2)), antall = ++h[g]; // bare gode treff teller i «Hiv ohoi»
    if (h[g + 2]) L.v += ret * KRAFT * okt * .25 / n; else if (antall >= nok && (n > 1 || q > .92)) { h[g + 2] = 1; L.v += ret * KRAFT * okt * .25 * Math.min(1, antall / Math.max(1, n)); k.hendelse({ t: 'hiv', g }); } // bonusen følger andelen, så tre mot fire er rettferdig
  },
  tikk(k, L, t, dt) {
    const s = dt / 1000, inne = [0, 1].map(g => k.pids.filter(p => L.lag[p] === g).length); if (L.tak.length) { k.hendelse({ t: 'tak', l: L.tak.slice(0, 80) }); L.tak = []; }
    if (L.w !== null) { // pausen etter et drag
      const ferdig = Math.max(...L.s) > 1 || L.d > 1 || !inne[0] || !inne[1]; if (ferdig) return t > L.wt + 3300;
      if (t > L.wt + PAUSE - 1500 && !L.klar) L.klar = 1; if (t > L.wt + PAUSE) Object.assign(L, { d: L.d + 1, f: Math.round(t + 250), x: 0, v: 0, w: null, hb: {}, klar: 0 }); if (L.w === null) for (const p of Object.values(L.sp)) p.b = -1; return false;
    }
    const naer = L.x * L.v > 0 ? 1 - .5 * L.x * L.x : 1; L.x = klem(L.x + L.v * s * naer, -1, 1); L.v *= Math.exp(-BREMS * s); // tyngst helt på kanten
    const sl = slag(L.d), slutt = t - L.f > sl.at(-1) + 380, tom = !inne[0] || !inne[1]; if (Math.abs(L.x) < 1 && !slutt && !tom) return false;
    let w = tom ? (inne[0] ? 0 : 1) : Math.abs(L.x) > .004 ? (L.x > 0 ? 1 : 0) : -1; const u = t - L.f; L.slag += klem(sl.filter(x => x < u - 100).length - INN, 0, MAKS + 1);
    if (w >= 0) L.s[w]++; L.w = w; L.wt = Math.round(t); L.x = w < 0 ? 0 : w ? 1 : -1; L.v = 0; k.hendelse({ t: 'slutt', w });
    return false;
  },
  tv: (k, L, t) => ({ d: L.d, f: L.f, x: runde(L.x), s: L.s, w: L.w, wt: L.wt }),
  mobil: (k, L, pid) => ({ d: L.d, f: L.f, x: runde(L.x), s: L.s, w: L.w }),
  fasit(k, L) {
    const total = [0, 1].map(g => { const l = k.pids.filter(p => L.lag[p] === g); return l.reduce((a, p) => a + presisjon(L, p), 0) / (l.length || 1); }), [r, g] = L.s;
    const vinner = r !== g ? (g > r ? 1 : 0) : Math.abs(total[0] - total[1]) > .002 ? (total[1] > total[0] ? 1 : 0) : -1, gi = {}, topp = Math.max(.01, ...k.pids.map(p => presisjon(L, p)));
    for (const p of k.pids) { const q = presisjon(L, p), v = L.lag[p] === vinner; gi[p] = Math.round((v ? (q < .15 ? 450 + q * 3000 : 900 + 100 * q / topp) : q ? 200 + 350 * Math.min(1, q / .85) : 50) / 10) * 10; }
    const rekke = [...k.pids].sort((a, b) => presisjon(L, b) - presisjon(L, a));
    return { gi, vinner, s: L.s, lag: L.lag, best: rekke[0], pr: Object.fromEntries(k.pids.map(p => [p, Math.round(presisjon(L, p) * 100)])), rad: Object.fromEntries(k.pids.map(p => [p, L.sp[p]?.best || 0])) };
  },
};
