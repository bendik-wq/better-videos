// Den tikkende gaven: løs en kjapp oppgave og kast gaven videre før den smeller. Den som sitter igjen med den, blir sotete smånisse.
// Lunta er serverens hemmelighet. Ut går bare takten (0 til 9), og den er med vilje litt upålitelig.
export const FLY = 800, KIL = 4500;
export const ventetid = takt => 720 * (180 / 720) ** (takt / 9); // ms mellom tikkene
const HOLD = 600, OPPGAVER = ['dra', 'trykk', 'form'], heltall = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
const antGaver = (n, per) => n < 2 ? 0 : Math.max(1, Math.min(Math.ceil(n / per), Math.floor(n / 3)));
const inne = (k, L) => k.pids.filter(p => L.sp[p] && !L.sp[p].ut);
// Så mange gaver og så lange lunter at det blir én igjen før tida er ute.
function plan(n, tid) {
  for (const per of [6, 5, 4, 3]) { let a = n, r = 0; while (a > 1) { a -= antGaver(a, per); r++; } const snitt = tid / Math.max(1, r) - 4600; if (snitt > 5600 || per === 3) return { per, snitt: Math.max(3600, Math.min(10000, snitt)) }; }
}
function nyOppgave(k, L, g, t) {
  const type = OPPGAVER[(OPPGAVER.indexOf(g.o?.type) + 1 + k.tilfeldig(2)) % 3]; // aldri to like på rad
  g.o = { nr: ++L.nr, type, klar: 0, laas: 0, fra: t, sist: 0 };
  if (type === 'dra') g.o.r = k.tilfeldig(4);
  if (type === 'trykk') { g.o.ruter = k.stokk([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5); g.o.igjen = [0, 1, 2, 3, 4]; }
  if (type === 'form') { g.o.valg = k.stokk([0, 1, 2, 3]); g.o.f = k.tilfeldig(4); g.o.hold = 0; }
  g.kil = []; g.kilt = [];
}
function fyllValg(k, L, g) { // de tre–fire man kan kaste til. De som fortsatt gjelder, blir stående på samme plass
  const alle = inne(k, L), opptatt = new Set(L.gaver.map(x => x.h)); let kan = alle.filter(p => !opptatt.has(p)); if (alle.length > 2 && kan.some(p => p !== g.fra)) kan = kan.filter(p => p !== g.fra);
  const nye = k.stokk(kan.filter(p => !g.valg.includes(p))); g.valg = g.valg.map(p => kan.includes(p) ? p : nye.pop()).filter(Boolean); while (g.valg.length < 4 && nye.length) g.valg.push(nye.pop());
}
const ferdig = g => g.o.klar && !g.kil.length;
function smell(k, L, g, t) {
  const p = L.sp[g.h]; p.ut = Math.max(1, Math.round(t)); p.kil = t + 2600; L.ute.push(g.h);
  for (const q of g.kilt) if (L.sp[q]) L.sp[q].kilp = Math.min(100, L.sp[q].kilp + 25);
  k.hendelse({ t: 'smell', g: g.id, p: g.h, plass: k.pids.length - k.pids.filter(q => L.sp[q]?.ut).length + 1 }); L.gaver = L.gaver.filter(x => x !== g); L.neste = Math.max(L.neste, t + (L.gaver.length ? 700 : 1500));
}
export default {
  id: 'tikk', navn: 'Den tikkende gaven', regel: 'Løs oppgaven og kast gaven videre før den smeller. Den som sitter igjen med den, er ute!',
  tid: k => k.pids.length > 16 ? 78 : 72, fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 1,
  start(k) { return { ring: k.stokk(k.pids), sp: Object.fromEntries(k.pids.map(p => [p, { ut: 0, kast: 0, rask: 0, fatt: 0, kil: 0, kilp: 0 }])), gaver: [], ute: [], nr: 0, neste: 2400, slutt: 0, maks: k.pids.length > 16 ? 73000 : 67000 }; },
  apent: L => ({ ring: L.ring }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object' || L.slutt) return;
    if (p.ut) { // smånissene kiler gaven, så den som holder den må vifte dem bort
      if (t < p.kil || !('kil' in v)) return; const g = L.gaver.find(g => g.id === v.kil); if (!g || t < g.land) return;
      if (g.kilt.length >= 3) { p.kil = t + 900; return k.til(pid, { full: 1 }); }
      p.kil = t + KIL; g.kil.push({ n: ++L.nr, p: pid }); g.kilt.push(pid); k.til(pid, { kilt: g.h }); return k.hendelse({ t: 'kil', p: pid, g: g.id });
    }
    const g = L.gaver.find(g => g.h === pid); if (!g || t < g.land) return; const o = g.o;
    if ('vift' in v) { const i = g.kil.findIndex(x => x.n === v.vift); if (i >= 0 && t - o.sist >= 60) { g.kil.splice(i, 1); o.sist = t; } return; }
    if (typeof v.til === 'string') {
      if (!ferdig(g) || !g.valg.includes(v.til) || !L.sp[v.til] || L.sp[v.til].ut || L.gaver.some(x => x.h === v.til)) return;
      const brukt = t - g.land, pluss = brukt < 2400 ? 25 : brukt < 3600 ? 10 : 0; p.kast++; p.rask += pluss; if (pluss) k.til(pid, { rask: pluss });
      k.hendelse({ t: 'kast', g: g.id, f: pid, h: v.til, rask: pluss === 25 ? 1 : 0 }); if (t >= g.sprekk) g.over++; g.fra = pid; g.h = v.til; g.land = t + FLY; g.valg = []; L.sp[v.til].fatt++; return nyOppgave(k, L, g, g.land);
    }
    if (v.nr !== o.nr || o.klar || t < o.laas) return;
    const feil = () => { o.laas = t + 650; o.hold = 0; k.til(pid, { feil: 1 }); };
    if (o.type === 'dra' && heltall(v.dra, 4) && t - o.fra > 200) v.dra === o.r ? o.klar = 1 : feil();
    if (o.type === 'trykk' && o.igjen.includes(v.tapp) && t - o.sist >= 60) { o.sist = t; o.igjen = o.igjen.filter(i => i !== v.tapp); if (!o.igjen.length) o.klar = 1; }
    if (o.type === 'form') { if (heltall(v.hold, 4)) { if (v.hold !== o.f) feil(); else if (!o.hold) o.hold = t; } else if (v.slipp) o.hold = 0; }
  },
  tikk(k, L, t, dt) {
    L.gaver = L.gaver.filter(g => { if (k.pids.includes(g.h)) return true; k.hendelse({ t: 'pff', g: g.id }); L.neste = t + 900; return false; }); // holderen dro fra festen
    let alle = inne(k, L); if (alle.length <= 1) return t > (L.slutt ||= t) + 2300;
    const { per, snitt } = plan(alle.length, Math.max(1, L.maks - t));
    while (t >= L.neste && L.gaver.length < antGaver(alle.length, per)) {
      const ledig = alle.filter(p => !L.gaver.some(g => g.h === p)); if (!ledig.length) break;
      const minst = Math.min(...ledig.map(p => L.sp[p].fatt)), h = k.stokk(ledig.filter(p => L.sp[p].fatt === minst))[0], land = t + 1100 + L.gaver.length * 250 * (t < 5000 ? 1 : 0), lunte = Math.max(4200, Math.min(12500, snitt * (.72 + k.rnd() * .6)));
      const g = { id: ++L.nr, h, fra: null, land, start: land, sprekk: land + lunte, vist: lunte * (.86 + k.rnd() * .34), takt: 0, fase: 0, valg: [], over: 0 }; nyOppgave(k, L, g, land); L.gaver.push(g); L.sp[h].fatt++; k.hendelse({ t: 'ny', g: g.id, h });
    }
    for (const g of [...L.gaver]) {
      g.takt = Math.min(9, Math.max(0, Math.floor(((t - g.start) / g.vist) ** 1.15 * 10) || 0)); g.fase += dt / ventetid(g.takt);
      if (t < g.land) continue; if (g.o.type === 'form' && g.o.hold && !g.o.klar && t - g.o.hold >= HOLD) g.o.klar = 1;
      fyllValg(k, L, g);
      if (t >= g.sprekk && t > g.land + Math.max(700, 2400 - g.over * 700 - (t > L.maks ? 900 : 0))) smell(k, L, g, t); // den som akkurat fikk den, har en siste sjanse. Den blir kortere for hvert kast på overtid
      else if (!g.valg.length && L.gaver.length > 1) { k.hendelse({ t: 'pff', g: g.id }); L.gaver = L.gaver.filter(x => x !== g); }
    }
    return false;
  },
  // g: [id, holder, fra, ms til den lander, takt, fase, løst?, antall som kiler]
  tv: (k, L, t) => ({ g: L.gaver.map(g => [g.id, g.h, g.fra, Math.max(0, Math.round(g.land - t)), g.takt, Math.round(g.fase * 100) / 100, ferdig(g) ? 1 : 0, g.kil.length]), ute: L.ute, slutt: L.slutt ? 1 : 0 }),
  mobil(k, L, pid, t) {
    const p = L.sp[pid], n = inne(k, L).length, kort = g => ({ i: g.id, h: g.h, k: g.takt, f: Math.round(g.fase * 100) / 100, full: g.kilt.length >= 3 ? 1 : 0, luft: t < g.land ? 1 : 0 });
    if (p.ut) return { ut: 1, plass: k.pids.length - L.ute.filter(q => k.pids.includes(q)).indexOf(pid), igjen: n, vent: Math.max(0, Math.round(p.kil - t)), bonus: p.kilp, g: L.gaver.map(kort) };
    const g = L.gaver.find(g => g.h === pid); if (!g) return { igjen: n, slutt: L.slutt ? 1 : 0, g: L.gaver.map(kort) };
    if (t < g.land) return { kommer: 1, fra: g.fra, k: g.takt, f: Math.round(g.fase * 100) / 100, igjen: n };
    const { nr, type, klar, r, ruter, igjen, valg, f, hold } = g.o;
    return { min: 1, igjen: n, k: g.takt, f: Math.round(g.fase * 100) / 100, o: { nr, type, klar, ...(type === 'dra' ? { r } : type === 'trykk' ? { ruter, igjen } : { valg, f, hold: hold ? 1 : 0 }) }, kil: g.kil, valg: g.valg };
  },
  fasit(k, L) {
    const igjen = inne(k, L), ute = [...L.ute].reverse().filter(p => k.pids.includes(p)), n = k.pids.length, gi = {}, bonus = p => Math.min(150, L.sp[p].rask) + L.sp[p].kilp;
    for (const p of igjen) gi[p] = (igjen.length === 1 ? 950 : 850) + bonus(p);
    ute.forEach((p, i) => { const plass = igjen.length + i; gi[p] = Math.round((n === 2 ? 350 : plass === 1 ? 720 : plass === 2 ? 590 : 60 + 500 * (1 - plass / n)) / 10) * 10 + bonus(p); });
    const rask = k.pids.map(p => [p, L.sp[p].kast]).sort((a, b) => b[1] - a[1])[0];
    return { gi, vinnere: igjen, rekke: [...igjen, ...ute], ute: L.ute, kast: rask && rask[1] > 1 ? rask : null };
  },
};
