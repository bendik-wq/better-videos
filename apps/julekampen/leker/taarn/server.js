// Pepperkaketårnet: ei plate svinger over tårnet ditt, trykk for å slippe den. Det som stikker utenfor, knekker av.
// Alle mål er i platebredder: 1 er ei hel plate. Svingen er en ren funksjon av tiden, så mobilen og TV-en tegner den selv.
export const UTSLAG = 1.15, START = 2300, PERFEKT = .07, MINST = .2, NESTE = 380, BOM = 1350, SLINGRING = 200;
export const periode = h => Math.round(1500 + 1350 * .935 ** h); // millisekunder fram og tilbake, raskere jo høyere tårnet er
export const side = n => n % 2 ? 1 : -1;
export const sving = (u, h, n) => -side(n) * UTSLAG * Math.asin(.95 * Math.cos(2 * Math.PI * Math.max(0, u) / periode(h))) / Math.asin(.95);
// Hva skjer når ei plate slippes på x over toppen [tx, w]? Mobilen bruker den samme til å svare med en gang.
export function treff(tx, w, x, rekke = 0) {
  const dx = x - tx, d = Math.abs(dx);
  if (d <= PERFEKT) { const c = rekke + 1; return { t: 'per', x: c >= 3 ? tx * .85 : tx, w: c >= 3 ? Math.min(1, w + .08) : w, c }; }
  if (w - d < .035) return { t: 'bom', c: 0 };
  return { t: 'ok', x: tx + dx / 2, w: Math.max(MINST, w - d), c: 0 };
}
const r3 = x => Math.round(x * 1000) / 1000, hundre = x => Math.round(x * 100);
const flat = r => r.flatMap(([x, w, k]) => [hundre(x), hundre(w), k]);
const hoyde = p => p.r.length - 1;
// Høyest først. Like høyt? Da teller perfekte slipp, så hvem som ble først ferdig.
const rekkefolge = (k, L) => k.pids.filter(p => L.sp[p]).sort((a, b) => { const p = L.sp[a], q = L.sp[b]; return hoyde(q) - hoyde(p) || q.per - p.per || p.sist - q.sist; });

export default {
  id: 'taarn', navn: 'Pepperkaketårnet', regel: 'Trykk når plata er midt over tårnet. Det som stikker utenfor, knekker av. Høyeste tårn vinner!',
  tid: 38, fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 15, mobilHver: 2,
  // r er platene nedenfra: [midten, bredden, 1 hvis perfekt]. Den første er grunnmuren. n er nummeret på plata som svinger, s når den startet.
  start: k => ({ rull: 0, sp: Object.fromEntries(k.pids.map((p, i) => [p, { r: [[0, 1, 0]], n: 1 + i % 2, s: START, c: 0, per: 0, best: 0, bom: 0, sist: 0 }])) }),
  apent: () => ({}),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object' || v.n !== p.n) return; // nummeret stopper dobbelttrykk
    let u = t - p.s; if (u < 0) return;
    if (typeof v.u === 'number' && Math.abs(v.u - u) <= SLINGRING) u = Math.max(0, v.u); // mobilen så plata litt før oss
    const h = hoyde(p), topp = p.r[h], x = sving(u, h, p.n), q = treff(topp[0], topp[1], x, p.c), ut = { t: q.t, p: pid, fx: hundre(x), fw: hundre(topp[1]), c: q.c };
    p.c = q.c; p.n++; p.sist = Math.round(t);
    if (q.t === 'bom') { // tårnet vakler: én plate ryker, men den nye toppen blir bred nok til å komme i gang igjen
      p.bom++; if (h) p.r.pop(); const ny = p.r[p.r.length - 1]; ny[1] = Math.max(.5, ny[1]); p.s = Math.round(t) + BOM;
    } else { if (q.t === 'per') { p.per++; p.best = Math.max(p.best, q.c); } p.r.push([r3(q.x), r3(q.w), q.t === 'per' ? 1 : 0]); p.s = Math.round(t) + NESTE; }
    const [a, b] = p.r[p.r.length - 1]; k.hendelse({ ...ut, x: hundre(a), w: hundre(b), h: hoyde(p) }); k.til(pid, { ...ut, ...this.mobil(k, L, pid) });
  },
  tikk: () => false,
  tv(k, L) { // ett helt tårn for hvert tikk på rundgang, så en TV som lastes på nytt får alt på plass
    const pids = k.pids.filter(p => L.sp[p]), hel = pids[L.rull++ % (pids.length || 1)];
    return { sp: Object.fromEntries(pids.map(p => { const q = L.sp[p]; return [p, [hoyde(q), q.n, q.s, q.c]]; })), hel: hel ? [hel, flat(L.sp[hel].r)] : null };
  },
  mobil(k, L, pid) {
    const p = L.sp[pid]; if (!p) return null; const rk = rekkefolge(k, L), h = hoyde(p), forst = L.sp[rk[0]];
    return { et: h, n: p.n, s: p.s, c: p.c, topp: flat(p.r.slice(-9)), plass: 1 + rk.indexOf(pid), av: rk.length, opp: hoyde(forst) - h };
  },
  fasit(k, L) {
    const rk = rekkefolge(k, L), N = rk.length, maks = rk.length ? hoyde(L.sp[rk[0]]) : 0, gi = {};
    rk.forEach((p, i) => { const h = hoyde(L.sp[p]); gi[p] = !h ? 0 : i === 0 ? 1000 : Math.round((60 + 440 * (h / maks) ** 2 + 480 * (1 - i / Math.max(1, N - 1)) ** 1.5) / 10) * 10; });
    return { gi, rekke: rk.map(p => [p, hoyde(L.sp[p]), L.sp[p].best]), taarn: Object.fromEntries(rk.slice(0, 12).map(p => [p, flat(L.sp[p].r)])) };
  },
};
