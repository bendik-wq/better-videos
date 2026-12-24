// Pakkeleken. Trill til deg pakker fra bordet, stjel på 6, gi bort på 1, og sitt med de gode når vekkerklokka ringer.
// Serveren avgjør alt. Innholdet i pakkene og når klokka ringer, er hemmelig til det skjer. Spillere og pakker er tall: plassen i L.med og i L.p.
import { TING, TROST, antallPakker, sett, summen, aapning } from './regler.js';

export const TID = { klar: 1400, ta: 20000, trekk: 3600, minst: 25000, mest: 38000, tyvFra: 9000, tyvTil: 14000, tyv: 6000, ring: 2800, apne: 16000, slutt: 2600, velg: 4000, gi: 6500, kast: 850 };
const pause = L => L.med.length <= 12 ? 900 : Math.min(1600, 900 + (L.med.length - 12) * 32); // store lag triller litt sjeldnere, så stua rekker å se hvem som stjeler
const eide = (L, i) => L.e.map((e, g) => e === i ? g : -1).filter(g => g >= 0).sort((a, b) => L.o[a] - L.o[b]), ledige = L => L.e.filter(e => e < 0).length, venter = L => L.sp.filter(s => s.v?.t === 'ta').length;
const tyvetid = (L, t) => L.f === 'stjel' && t >= L.tyv && t < L.tyv + TID.tyv;
// Fra hvilket øye og oppover stjeler man? 6 til vanlig, 5 for den som sitter tomhendt, 4 i tyvetimen (5 i store lag).
export const grense = (L, i, t) => tyvetid(L, t) ? (L.med.length > 14 ? 5 : 4) : eide(L, i).length ? 6 : 5;
const fase = (L, f, t) => { L.f = f; L.f0 = Math.round(t); for (const s of L.sp) s.v = null; }, flytt = (L, g, til) => { L.e[g] = til; L.o[g] = ++L.nr; };
const her = (k, L) => { const p = new Set(k.pids); return L.med.map((x, i) => p.has(x) ? i : -1).filter(i => i >= 0); };

// Tre pakker å velge mellom. Tar noen andre en av dem først, kommer en ny i stedet.
function tilbud(k, L, l) { l = l.filter(g => L.e[g] < 0); const r = k.stokk(L.e.map((e, g) => e < 0 && !l.includes(g) ? g : -1).filter(g => g >= 0)); while (l.length < 3 && r.length) l.push(r.pop()); return l; }
// Pakker som ligger igjen på bordet: først til dem som ingen har, så til tilfeldige.
function delUt(k, L) { const alle = k.stokk(her(k, L)); if (!alle.length) return; let r = []; for (const g of k.stokk(L.e.map((e, g) => e < 0 ? g : -1).filter(g => g >= 0))) { if (!r.length) { r = alle.filter(i => !eide(L, i).length); if (!r.length) r = [...alle]; } const i = r.shift(); flytt(L, g, i); k.hendelse({ t: 'ta', i, g }); } }

function kast(k, L, i, t) {
  const s = L.sp[i]; if (!['ta', 'stjel'].includes(L.f) || s.v || t < L.f0 + (L.f === 'ta' ? TID.klar : 0) || t - s.s < pause(L) - 60) return;
  const n = 1 + k.tilfeldig(6); s.s = Math.round(t); s.n = n; s.k++;
  if (L.f === 'ta') { if (n >= 5 && ledige(L) > venter(L)) s.v = { t: 'ta', l: tilbud(k, L, []), til: s.s + TID.kast + TID.velg }; }
  else if (n >= grense(L, i, t)) { // de du har ristet på før, er alltid med, ellers tolv tilfeldige når det er mange
    let l = k.stokk(L.e.map((e, g) => e !== i ? g : -1).filter(g => g >= 0)); if (L.med.length > 14) l = [...l.filter(g => s.vet.includes(g)), ...l.filter(g => !s.vet.includes(g))].slice(0, 12); if (l.length) s.v = { t: 'st', l: l.sort((a, b) => L.e[a] - L.e[b] || a - b), til: s.s + TID.kast + TID.velg };
  } else if (n === 1 && eide(L, i).length && her(k, L).length > 1) s.v = { t: 'gi', til: s.s + TID.kast + TID.gi };
  k.hendelse({ t: 'k', i, n, ...(s.v ? { v: s.v.t } : {}) }); svar(k, L, i, t, { t: 'k', n });
}
const svar = (k, L, i, t, h) => k.til(L.med[i], { ...h, m: mobil(k, L, L.med[i], t) }); // rett til mobilen, uten å vente på neste runde med meldinger
function ta(k, L, i, g, t) { L.sp[i].v = null; flytt(L, g, i); k.hendelse({ t: 'ta', i, g }); svar(k, L, i, t, { t: 'ta', g }); }
function velg(k, L, i, g, t) {
  const s = L.sp[i], v = s.v; if (!v || v.t === 'gi' || !v.l.includes(g) || t < s.s + 300) return;
  if (v.t === 'ta') { if (L.e[g] < 0) ta(k, L, i, g, t); return; }
  const fra = L.e[g]; if (fra === i) return; s.v = null; flytt(L, g, i); s.st++; k.hendelse({ t: 'st', i, m: fra, g }); svar(k, L, i, t, { t: 'st', i: fra, g }); if (fra >= 0) { L.sp[fra].mi++; svar(k, L, fra, t, { t: 'tap', i, g }); }
}
function gi(k, L, i, g, m, t) {
  const s = L.sp[i]; if (s.v?.t !== 'gi' || L.e[g] !== i || m === i || !her(k, L).includes(m) || t < s.s + 300) return;
  s.v = null; flytt(L, g, m); s.ga++; k.hendelse({ t: 'gi', i, m, g }); svar(k, L, i, t, { t: 'gi', i: m, g }); svar(k, L, m, t, { t: 'fikk', i, g });
}
function rist(k, L, i, g, t) { const s = L.sp[i]; if (!['ta', 'trekk', 'stjel'].includes(L.f) || L.e[g] !== i || t - s.r < 500) return; s.r = Math.round(t); if (!s.vet.includes(g)) s.vet.push(g); k.hendelse({ t: 'ri', i, g }); svar(k, L, i, t, { t: 'ri', g }); }

const apnet = (L, i) => L.tr.filter(q => q.ute).flatMap(q => q.p).filter(g => L.e[g] === i);
function mobil(k, L, pid, t) {
  const i = L.med.indexOf(pid), s = L.sp[i]; if (!s) return null; const v = s.v, hint = g => s.vet.includes(g) ? TING[L.p[g].i].hint : 0, m = { f: L.f, k: s.k, n: s.n, mi: eide(L, i).map(g => [g, hint(g)]) }; if (pause(L) > 900) m.w = pause(L);
  if (L.f === 'ta') { m.b = ledige(L); m.o = 5; if (t < L.f0 + TID.klar) m.vent = 1; }
  if (L.f === 'stjel') { m.o = grense(L, i, t); if (tyvetid(L, t)) m.y = 1; }
  if (v) m.v = { t: v.t, r: Math.max(0, Math.round(v.til - t)), ...(v.l ? { l: v.l.map(g => v.t === 'ta' ? [g] : [g, L.e[g], hint(g)]) } : {}) };
  if (L.f === 'apne' || L.f === 'slutt') { const a = apnet(L, i); m.a = a.map(g => [g, L.p[g].i]); m.s = summen(a.map(g => L.p[g].i)); if (L.f === 'slutt') m.s ??= TROST; const n = L.tr.find(q => !q.ute); if (n?.p.some(g => L.e[g] === i) && t - L.f0 >= n.t0) m.na = 1; }
  return m;
}
const slutt = (L, i) => summen(L.p.filter((_, g) => L.e[g] === i).map(p => p.i)) ?? TROST;

export default {
  id: 'pakke', navn: 'Pakkeleken', regel: 'Trill terningen! 6 stjeler en pakke, 1 gir bort en. Når klokka ringer, åpner vi alt.', tid: 86, fasitTid: 8, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2, risiko: true,
  start(k) {
    const med = [...k.pids], N = antallPakker(med.length), f = k.stokk([0, 1, 2, 3, 4]), c = k.stokk([0, 1, 2, 3, 4, 5]), ting = k.stokk(sett(N, k.stokk)); // form og farge sier ingenting om innholdet, og ingen pakker er like
    return { med, p: k.stokk(ting.map((i, j) => ({ f: f[j % 5], c: c[(Math.floor(j / 5) + j % 5) % 6], i }))), e: Array(N).fill(-1), o: Array(N).fill(0), nr: 0, f: 'ta', f0: 0, sp: med.map(() => ({ s: -9e3, n: 0, k: 0, v: null, r: -9e3, vet: [], st: 0, mi: 0, ga: 0 })), tyv: 0, ring: 0, tr: [] };
  },
  apent: L => ({ p: L.p.map(p => [p.f, p.c]) }),
  inn(k, L, pid, v, t) {
    const i = L.med.indexOf(pid); if (i < 0 || !v || typeof v !== 'object' || Array.isArray(v)) return; const har = n => Object.hasOwn(v, n), nr = x => Number.isInteger(x) && x >= 0 && x < 99 ? x : -1;
    if (har('k')) kast(k, L, i, t); else if (har('v')) velg(k, L, i, nr(v.v), t); else if (har('g')) gi(k, L, i, nr(v.g), nr(v.m), t); else if (har('r')) rist(k, L, i, nr(v.r), t);
    else if (har('b')) { if (L.sp[i].v?.t === 'gi') { L.sp[i].v = null; svar(k, L, i, t, { t: 'b' }); } }
    else if (har('hopp') && ['ring', 'apne', 'slutt'].includes(L.f) && t - L.sp[i].r > 350) { L.sp[i].r = Math.round(t); k.hendelse({ t: 'hopp', i }); }
  },
  tikk(k, L, t) {
    const u = t - L.f0, inne = new Set(her(k, L)); if (['ta', 'trekk', 'stjel'].includes(L.f)) L.e.forEach((e, g) => { if (e >= 0 && !inne.has(e)) flytt(L, g, -1); }); // noen har gått: pakkene deres legges på bordet
    L.sp.forEach((s, i) => { if (s.v && !inne.has(i)) s.v = null; });
    if (L.f === 'ta') {
      L.sp.forEach((s, i) => { if (s.v?.t !== 'ta') return; if (s.v.l.some(g => L.e[g] >= 0) || !s.v.l.length) s.v.l = tilbud(k, L, s.v.l); if (t >= s.v.til && s.v.l.length) ta(k, L, i, s.v.l[k.tilfeldig(s.v.l.length)], t); });
      if (!ledige(L) || u >= TID.ta) { delUt(k, L); fase(L, 'trekk', t); L.sp.forEach(s => { s.s = -9e3; }); }
    } else if (L.f === 'trekk') { if (u >= TID.trekk) { fase(L, 'stjel', t); L.ring = Math.round(t + TID.minst + k.tilfeldig(TID.mest - TID.minst + 1)); L.tyv = Math.round(t + TID.tyvFra + k.tilfeldig(TID.tyvTil - TID.tyvFra + 1)); } }
    else if (L.f === 'stjel') {
      for (const s of L.sp) if (s.v && t >= s.v.til) s.v = null; // for sent: sjansen er tapt
      if (t >= L.ring) { delUt(k, L); fase(L, 'ring', t); L.ring = 0; L.tr = aapning(L.p, L.e, TID.apne); }
    } else if (L.f === 'ring') { if (u >= TID.ring) fase(L, 'apne', t); }
    else if (L.f === 'apne') { for (const q of L.tr) if (!q.ute && u >= q.pop) q.ute = 1; if (u >= (L.tr.at(-1)?.t1 ?? 0)) fase(L, 'slutt', t); }
    else if (L.f === 'slutt') return u >= TID.slutt;
    return false;
  },
  // TV-en får aldri vite hva som er i en pakke før den er åpnet, og heller ikke når klokka ringer.
  tv(k, L, t) {
    const m = { f: L.f, f0: L.f0, e: L.e }; if (L.f === 'ta' || L.f === 'stjel') m.v = L.sp.map((s, i) => s.v ? [i, s.v.t] : 0).filter(Boolean); if (tyvetid(L, t)) m.y = 1;
    if (L.f === 'apne' || L.f === 'slutt') { m.i = {}; for (const q of L.tr) if (q.ute) for (const g of q.p) m.i[g] = L.p[g].i; const n = L.tr.findIndex(q => t - L.f0 < q.t1), q = L.tr[n]; if (q) m.a = [n, L.tr.length, q.p, q.t0, q.pop, q.t1]; }
    return m;
  },
  mobil,
  fasit(k, L) {
    const inne = her(k, L), gi = Object.fromEntries(inne.map(i => [L.med[i], slutt(L, i)])), best = (n, min = 1) => { const m = Math.max(...inne.map(i => L.sp[i][n])), l = inne.filter(i => L.sp[i][n] === m); return m >= min && l.length === 1 ? [L.med[l[0]], m] : null; }, g = L.p.findIndex(p => p.i === 'gull');
    return { gi, p: L.p.map((p, g) => [L.e[g], p.i]), gull: L.med[L.e[g]] ?? null, tyv: best('st', 2), offer: best('mi', 3) };
  },
};
