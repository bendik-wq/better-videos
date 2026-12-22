// Hinderløpet: alle løper av seg selv, og det gjelder å hoppe og dukke i rett øyeblikk.
import { START, MAL, KLAR, VARER, SVEIP, FALL, FART, lagBane, vei } from './bane.js';
const SEN = 120, NAADE = 60, PERF = 75, KONTAKT = .4; // slingringsmonn for tregt nett, for den som lander litt tidlig, og hvor nøyaktig et perfekt trykk er
const r1 = x => Math.round(x * 100) / 100, klem = (x, a, b) => Math.min(b, Math.max(a, x));
const dekker = (h, v, tc) => h && h[0] === v && h[1] <= tc + SEN && tc <= h[2] + NAADE;
const stilling = (k, L) => k.pids.filter(p => L.sp[p]).sort((a, b) => (L.sp[a].mal || 1e9) - (L.sp[b].mal || 1e9) || L.sp[b].x - L.sp[a].x);

export default {
  id: 'hinder', navn: 'Hinderløpet', regel: 'Du løper av deg selv. Hopp over det lave og dukk under det høye. Rett øyeblikk gir ekstra fart!',
  tid: 48, fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 15, mobilHver: 2,
  // a: [1 hopp | 2 dukk, fra, til], f: forrige bevegelse, i: neste hinder, tc: når det hinderet ble nådd, ned: ligger i snøen til, driv: ekstra fart til
  start: k => ({ bane: lagBane(k.tilfeldig(1e9)), inne: 0, slutt: 0, sp: Object.fromEntries(k.pids.map(p => [p, { x: START, v: 0, a: null, f: null, i: 0, tc: 0, ned: 0, driv: 0, rekke: 0, maks: 0, rene: 0, perf: 0, trykk: 0, mal: 0, plass: 0 }])) }),
  apent: L => ({ bane: L.bane }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid], g = v && typeof v === 'object' ? v.g : 0; if (!p || (g !== 1 && g !== 2) || t < KLAR || p.mal || t < p.ned) return;
    if (p.a && t < p.a[2] + 70) { if (p.a[0] === g || t < p.a[1] + 300) return; p.a[2] = Math.min(p.a[2], t); } // midt i en bevegelse kan man bare bytte til den andre, og ikke med en gang
    p.f = p.a; p.a = [g, t, t + VARER]; p.trykk++;
  },
  tikk(k, L, t, dt) {
    const fra = Math.max(KLAR, t - dt), s = (t - fra) / 1000; if (s <= 0) return;
    const ute = k.pids.filter(p => L.sp[p] && !L.sp[p].mal), leder = Math.max(START, ...k.pids.map(p => L.sp[p]?.x ?? START));
    for (const id of ute) {
      const p = L.sp[id], bak = klem((leder - p.x - 1.5) / 13, 0, 1); // strikken: de som henger etter, får litt drahjelp
      const vil = t < p.ned ? 1.2 : FART * (1 + .015 * Math.min(p.rekke, 8) + .34 * bak + (t < p.driv ? .18 : 0));
      p.v += klem(vil - p.v, -40 * s, 11 * s); const x0 = p.x; p.x += p.v * s; const da = x => fra + (x - x0) / (p.x - x0 || 1) * (t - fra);
      const h = L.bane[p.i];
      if (h) {
        if (!p.tc && p.x >= h[0] - KONTAKT) p.tc = da(h[0] - KONTAKT);
        if (p.tc) {
          const v = vei(h[1]), ren = dekker(p.a, v, p.tc) ? p.a : dekker(p.f, v, p.tc) ? p.f : null;
          if (ren) {
            const perf = Math.abs(p.tc - ren[1] - SVEIP) < PERF; p.rekke++; p.rene++; p.maks = Math.max(p.maks, p.rekke); p.i++; p.tc = 0;
            if (perf) { p.perf++; p.driv = t + 800; k.hendelse({ t: 'perf', p: id }); } k.til(id, { t: perf ? 'perf' : 'ren', n: p.rekke });
          } else if (t > p.tc + SEN) { // smell
            const i = p.i; if (p.rekke > 2) k.hendelse({ t: 'brutt', p: id, n: p.rekke }); p.rekke = 0; p.i++; p.tc = 0; p.a = p.f = null; p.ned = t + FALL; p.driv = 0; k.hendelse({ t: 'treff', p: id, i }); k.til(id, { t: 'treff', i });
          }
        }
      }
      if (p.x >= MAL) p.mal = Math.round(da(MAL));
    }
    for (const id of ute.filter(p => L.sp[p].mal).sort((a, b) => L.sp[a].mal - L.sp[b].mal)) { L.sp[id].plass = ++L.inne; k.svart(id); k.hendelse({ t: 'mal', p: id, n: L.inne }); }
    if (k.pids.filter(p => k.paa(p)).every(p => !L.sp[p] || L.sp[p].mal)) return (L.slutt ||= t) && t > L.slutt + 1500;
  },
  // [x, fart, hva (0 løper, 1 hopper, 2 dukker, 3 ligger), hvor lenge, rekke, plass i mål]
  tv: (k, L, t) => ({ sp: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(id => { const p = L.sp[id], ned = t < p.ned, a = !ned && p.a && t < p.a[2] ? p.a : 0; return [id, [r1(p.x), r1(p.v), ned ? 3 : a ? a[0] : 0, Math.round(ned ? t - p.ned + FALL : a ? t - a[1] : 0), p.rekke, p.plass]]; })) }),
  mobil: (k, L, pid, t) => { const p = L.sp[pid]; if (!p) return null; return { x: r1(p.x), v: r1(p.v), i: p.i, ned: Math.max(0, Math.round(p.ned - t)), rekke: p.rekke, plass: stilling(k, L).indexOf(pid) + 1, n: k.pids.length, mal: p.plass }; },
  fasit(k, L) {
    const rekke = stilling(k, L), n = rekke.length, gi = {}, tot = L.bane.length;
    rekke.forEach((id, i) => { const p = L.sp[id]; gi[id] = !p.trykk ? 0 : Math.round(((i === 0 ? 850 : 100 + 600 * (1 - i / Math.max(2, n))) + 150 * p.rene / tot) / 10) * 10; });
    return { gi, rekke: rekke.map(id => { const p = L.sp[id]; return [id, p.mal ? p.mal - KLAR : 0, p.rene, p.maks, p.perf, r1(p.x)]; }), tot };
  },
};
