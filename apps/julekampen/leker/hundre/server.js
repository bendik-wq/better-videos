// Hundre nisser svarte: lagene leter etter de vanligste svarene i en undersøkelse som er ren spøk. Laget som ligger under, får én sjanse til å stjele potten.
import { SPM } from './bank.js';
import { treffAlle } from './treff.js';
export const LAG = 4500, SVAR = 24e3, TYV = 10e3, RAN = 3000, PRESS = 8000, HJELP = 7000, OM = 800, SPORSMAL = 3;
const spm = L => SPM[L.spm[L.q]], lagAv = (L, p) => L.lag.findIndex(l => l.p.includes(p)), skjulte = L => L.pl.flatMap((p, i) => p ? [] : [i]);
// Knappene gir aldri det vanligste eller det sjeldneste skjulte svaret, så det alltid er noe igjen til dem som skriver, og til tyvene.
const ledige = L => { const s = skjulte(L); return L.fase === 'tyv' ? s : s.slice(1, -1); };
const total = L => L.sum.map((s, i) => s + (L.lagt ? 0 : L.pot[i])), med = (k, L, i) => L.lag[i].p.filter(p => k.pids.includes(p));

// Kveldens lag hvis dere spiller i lag, ellers to jevne lag i slangerekkefølge på poeng.
function lagene(k) {
  const nr = new Map(k.pids.map(p => [p, k.spiller(p)?.lag])), har = [...new Set(nr.values())].filter(n => Number.isInteger(n) && n >= 0 && n < 4).sort();
  if (har.length > 1) { const l = har.map(n => ({ nr: n, p: k.pids.filter(p => nr.get(p) === n) })); for (const p of k.pids) if (!har.includes(nr.get(p))) l.reduce((a, b) => b.p.length < a.p.length ? b : a).p.push(p); return l; }
  const l = [{ nr: -1, p: [] }, { nr: -1, p: [] }]; k.stokk(k.pids).sort((a, b) => k.spiller(b).poeng - k.spiller(a).poeng).forEach((p, i) => l[[0, 1, 1, 0][i % 4]].p.push(p)); return l;
}
function forslag(k, L, pid, rett) { // ett nytt forslag som ikke alt står på mobilen
  const q = spm(L), har = L.f[pid].map(f => f && f[1]), r = rett ? ledige(L).filter(i => !har.includes(q.svar[i].x)) : [];
  if (r.length) { const i = r[k.tilfeldig(r.length)]; return [L.nr++, q.svar[i].x, i]; }
  const fri = q.feil.filter(x => !har.includes(x)), nye = fri.filter(x => !L.sett[pid].includes(x)), x = (nye.length ? nye : fri)[k.tilfeldig((nye.length ? nye : fri).length)]; if (!nye.length) L.sett[pid] = []; L.sett[pid].push(x); return [L.nr++, x, -1];
}
const fire = (k, L, pid, rette) => { L.f[pid] = []; for (let i = 0; i < 4; i++) L.f[pid].push(forslag(k, L, pid, i < rette)); L.f[pid] = k.stokk(L.f[pid]); };
function nytt(k, L, t) {
  Object.assign(L, { fase: 'svar', t0: t, slutt: t + SVAR, pl: [0, 0, 0, 0, 0, 0], pot: L.lag.map(() => 0), lagt: 0, tyv: -1, off: -1, stjal: 0, press: 0 });
  for (const l of L.lag) [...l.p].filter(p => k.pids.includes(p)).sort((a, b) => k.spiller(a).poeng - k.spiller(b).poeng).forEach((p, i) => { L.sett[p] = []; fire(k, L, p, 2); L.pause[p] = t + HJELP + Math.min(9000, i * 1300); L.sist[p] = 0; }); // den som ligger sist, får nissehjelp først
  k.hendelse({ t: 'nytt', q: L.q });
}
function vis(L, t) { L.fase = 'vis'; L.t0 = t; L.slutt = t + 500 + skjulte(L).length * 450 + 2300; }
function tyveri(k, L, t) { // laget med minst i potten får sjansen til å ta den største
  const l = L.lag.map((_, i) => i).filter(i => med(k, L, i).length), minst = [...l].sort((a, b) => L.pot[a] - L.pot[b] || L.sum[a] - L.sum[b])[0], off = l.filter(i => i !== minst).sort((a, b) => L.pot[b] - L.pot[a] || L.sum[b] - L.sum[a])[0];
  if (off === undefined || !L.pot[off] || !med(k, L, minst).some(k.paa)) return vis(L, t);
  Object.assign(L, { fase: 'tyv', t0: t, slutt: t + TYV, tyv: minst, off }); const n = med(k, L, minst); for (const p of n) { L.sett[p] = []; fire(k, L, p, k.rnd() < 1.4 / n.length ? 1 : 0); L.pause[p] = L.sist[p] = 0; } // jo flere tyver, jo færre har svaret på knappene
  k.hendelse({ t: 'sjanse', l: minst, fra: off, s: L.pot[off] });
}
function aapne(k, L, i, pid, halv, t) {
  const l = lagAv(L, pid), s = spm(L).svar[i], v = Math.max(1, Math.round(s.n * (L.q + 1) * (halv ? .5 : 1))), f = L.funn[pid] ||= [0, 0], ran = L.fase === 'tyv'; L.pl[i] = { l, p: pid, hj: halv ? 1 : 0 }; L.pot[l] += v; f[0]++; f[1] += v;
  k.til(pid, { g: 'rett', x: s.x, n: s.n, v, hj: halv ? 1 : 0 }); k.hendelse({ t: 'treff', p: pid, i, l, v, hj: halv ? 1 : 0 });
  if (ran) { L.stjal = L.pot[L.off]; L.pot[l] += L.stjal; L.pot[L.off] = 0; f[1] += Math.round(L.stjal * .25); for (const p of L.pl) if (p && p.l === L.off) p.l = l; L.kupp.push([pid, L.stjal]); L.fase = 'ran'; L.t0 = t; L.slutt = t + RAN; k.hendelse({ t: 'ran', p: pid, fra: L.off, til: l, s: L.stjal }); return; }
  const tomt = !ledige(L).length; for (const p of k.pids) if (L.f[p]) L.f[p] = tomt ? [] : L.f[p].map(x => x[2] === i ? forslag(k, L, p, true) : x);
}
const plater = L => L.pl.map((p, i) => p ? [spm(L).svar[i].x, spm(L).svar[i].n, p.l, p.p, p.hj] : 0);

export default {
  id: 'hundre', navn: 'Hundre nisser svarte', regel: 'Vi spurte hundre nisser. Finn de vanligste svarene før det andre laget!',
  tid: 130, fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) {
    const lag = lagene(k), s = []; for (let i = 0; s.length < SPORSMAL; i++) { const n = k.trekk(SPM.length, '', i => SPM[i].s); if (!s.includes(n) || i > 9) s.push(n); }
    return { lag, spm: s, q: 0, fase: 'lag', t0: 0, slutt: LAG, pl: [0, 0, 0, 0, 0, 0], pot: lag.map(() => 0), sum: lag.map(() => 0), lagt: 0, tyv: -1, off: -1, stjal: 0, press: 0, nr: 1, f: {}, sett: {}, pause: {}, sist: {}, hei: {}, funn: {}, prov: {}, kupp: [] };
  },
  apent: L => ({ lag: L.lag }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return; const l = lagAv(L, pid); if (l < 0) return;
    if (v.hei === 1) { if (t < (L.hei[pid] || 0)) return; L.hei[pid] = t + 900; L.prov[pid] ||= 0; k.hendelse({ t: 'hei', p: pid }); return; }
    const tyv = L.fase === 'tyv'; if (tyv ? l !== L.tyv : L.fase !== 'svar' || skjulte(L).length < 2) return; const q = spm(L); let x = '';
    if (typeof v.g === 'string') {
      if (t < (L.sist[pid] || 0)) return; x = v.g.slice(0, 60).replace(/[^\p{L}\p{N} !?.,'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); if (!x) return;
      L.sist[pid] = t + OM; const alle = treffAlle(x, q), i = alle.find(j => !L.pl[j]); if (i !== undefined) return aapne(k, L, i, pid, false, t); if (alle.length) return k.til(pid, { g: 'tatt', x: q.svar[alle[0]].x });
    } else if (Number.isInteger(v.f)) {
      const f = L.f[pid] || [], n = f.findIndex(e => e[0] === v.f); if (n < 0 || t < (L.pause[pid] || 0)) return; const [, tekst, r] = f[n]; if (r >= 0 && L.pl[r]) return; x = tekst; const mange = Math.min(6000, Math.max(0, k.pids.length - 7) * 500);
      L.pause[pid] = tyv ? 1e9 : t + 7500 + mange; if (r >= 0) return aapne(k, L, r, pid, true, t); if (!tyv) f[n] = forslag(k, L, pid, false);
    } else return;
    L.prov[pid] = (L.prov[pid] || 0) + 1; k.til(pid, { g: 'feil', x }); k.hendelse({ t: 'bom', p: pid, x: x.length > 24 ? x.slice(0, 23) + '…' : x });
  },
  tikk(k, L, t) {
    const skj = skjulte(L), ute = t >= L.slutt;
    if (L.fase === 'lag') { if (ute) nytt(k, L, t); }
    else if (L.fase === 'svar') {
      if (ute || skj.length < 2) tyveri(k, L, t); // den siste plata er alltid tyvenes sjanse
      else if (skj.length < 3 && !L.press) { L.press = 1; L.slutt = Math.min(L.slutt, t + PRESS); L.t0 = Math.min(L.t0, L.slutt - SVAR); k.hendelse({ t: 'siste', n: skj.length }); }
    } else if (L.fase === 'tyv') { if (ute || !med(k, L, L.tyv).some(k.paa)) { k.hendelse({ t: 'trygt', l: L.off, s: L.pot[L.off] }); vis(L, t); } }
    else if (L.fase === 'ran') { if (ute) vis(L, t); }
    else if (L.fase === 'vis') {
      if (skj.length && t - L.t0 > 500 + (L.vist || 0) * 450) { L.vist = (L.vist || 0) + 1; const i = skj[skj.length - 1]; L.pl[i] = { l: -1, p: '', hj: 0 }; k.hendelse({ t: 'apne', i }); } // det vanligste til slutt
      if (ute) { L.vist = 0; L.sum = total(L); L.lagt = 1; if (L.q + 1 < SPORSMAL) { L.q++; nytt(k, L, t); } else { L.fase = 'slutt'; L.t0 = t; L.slutt = t + 900; } }
    } else return ute;
  },
  tv: (k, L, t) => ({ f: L.fase, q: L.q, u: Math.max(0, Math.round(L.slutt - t)), v: L.slutt - L.t0, s: L.fase === 'lag' ? '' : spm(L).s, pl: plater(L), pot: L.lagt ? L.pot.map(() => 0) : L.pot, sum: L.sum, tyv: L.tyv, off: L.off, stjal: L.stjal }),
  mobil(k, L, pid, t) {
    const j = lagAv(L, pid), aktiv = L.fase === 'svar' || (L.fase === 'tyv' && j === L.tyv), p = L.pause[pid] || 0, f = L.funn[pid] || [0, 0];
    return { f: L.fase, q: L.q, u: Math.max(0, Math.round(L.slutt - t)), v: L.slutt - L.t0, s: L.fase === 'lag' ? '' : spm(L).s, j, pl: plater(L).map(x => x && x.slice(0, 3)), pot: L.pot, tot: total(L), tyv: L.tyv, off: L.off, stjal: L.stjal, mine: f, ...(aktiv ? { fo: (L.f[pid] || []).map(x => [x[0], x[1]]), pa: p > 1e8 ? -1 : Math.max(0, Math.round(p - t)) } : {}) };
  },
  fasit(k, L) {
    const sum = total(L), alt = sum.reduce((a, b) => a + b, 0), m = L.lag.length, best = Math.max(140, ...Object.values(L.funn).map(f => f[1])), mx = Math.max(...sum), gi = {}, kraft = Math.min(1, .35 + .65 * alt / 220);
    L.lag.forEach((l, i) => { for (const p of l.p) { const f = L.funn[p]; gi[p] = alt ? Math.round((Math.min(750, Math.max(170, 390 + 1300 * (sum[i] / alt - 1 / m))) * kraft + 450 * (f ? f[1] : 0) / best) / 10) * 10 : L.prov[p] ? 50 : 0; } }); // lagets andel, pluss det du fant selv
    const topp = Object.entries(L.funn).filter(([p]) => k.pids.includes(p)).sort((a, b) => b[1][1] - a[1][1]);
    return { gi, lag: L.lag, sum, v: alt && sum.filter(s => s === mx).length === 1 ? sum.indexOf(mx) : -1, topp: topp.slice(0, 5).map(([p, f]) => [p, ...f]), funn: Object.fromEntries(topp.map(([p, f]) => [p, f[0]])), kupp: L.kupp, pl: plater(L), s: spm(L).s };
  },
};
