// Drinkmesteren: alle er bartendere. Først en bestilling fra gjesten i baren, så en egen oppfinnelse. Nissen smaker på alt.
// Serveren avgjør alt. Hva de andre har i glasset er hemmelig til smakingen: TV-en får bare farger og mengder.
import { VARER, VARE, MAKS, medAlkohol } from './varer.js';
import { OPPSKRIFTER, OPPSKRIFT, BESTILLES, midt } from './oppskrifter.js';
import { smakspoeng, bestillingspoeng, drypp, lag, likhet, passer } from './smak.js';

export const TID = { bestill: 3500, miks: [32000, 34000], tips: [11000, 20000], venner: 12000, server: 1300, mellom: 2500, hale: 700 };
const PRIS = [500, 700], BONUS = 200, TYV = 200; // det meste man kan få i hver omgang, kveldens beste drink, og det meste en tyv kan få av ett drypp
export const verdi = (r, smak) => PRIS[r] * (Math.max(0, smak) / 100) ** 1.6; // de beste drinkene er verdt mye mer enn de middels gode
const MOTIV = ['Motiv: ren misunnelse', 'Motiv: ville se Nissen grine', 'Motiv: syntes det gikk for bra', 'Motiv: «det var et uhell»', 'Motiv: lang barndom med tran', 'Motiv: det klødde i fingrene', 'Motiv: juleknask til alle, ikke til deg', 'Motiv: trodde det var pynt', 'Motiv: har ventet på dette i hele år', 'Motiv: ingen, bare rampestreker'];
const HVA = ['tran', 'salt', 'chili'], heltall = (x, a, b) => (Number.isInteger(x) && x >= a && x <= b ? x : null);

// Hvor lenge hver drink får stå foran Nissen, dårligste først. Mange spillere: de siste fire får god tid, resten går i en fei.
export function lengder(n) {
  if (n <= 7) { const d = Math.min(4600, Math.floor(23800 / n)); return Array.from({ length: n }, (_, i) => (i === n - 1 ? d + 700 : d)); }
  const f = 4, rask = Math.max(380, Math.min(2300, Math.floor((25600 - 10900) / (n - f)))); return Array.from({ length: n }, (_, i) => (i === n - 1 ? 3400 : i >= n - f ? 2500 : rask));
}

// --- Hylla ---
const GODE = VARER.filter((v) => v.slag !== 'rart').map((v) => v.id), RARE = VARER.filter((v) => v.slag === 'rart').map((v) => v.id), alle = (r) => [...new Set(r.del.flatMap(([id]) => id.split('|')))];
function hylleTil(k, r) { // bestillingen: alt som trengs, noe som ligner, og et par rare ting
  const ut = new Set(r.del.map(([id]) => id.split('|')[0])); for (const x of r.kan.slice(0, 2)) ut.add(x);
  let alk = [...ut].filter(medAlkohol).length; const maks = r.alk ? 7 : 5, fyll = k.stokk(GODE.filter((x) => !ut.has(x)));
  for (const x of k.stokk(RARE).slice(0, 2)) ut.add(x);
  for (const x of fyll) { if (ut.size >= 16) break; if (medAlkohol(x)) { if (alk >= maks) continue; alk++; } ut.add(x); }
  return k.stokk([...ut]);
}
function hylleFri(k) { // egen oppfinnelse: minst to klassikere uten alkohol og én med ligger gjemt i hylla, og tre ting som ingen burde drikke
  const ut = new Set(), uten = k.stokk(OPPSKRIFTER.filter((r) => !r.alk)), med = k.stokk(OPPSKRIFTER.filter((r) => r.alk)); let alk = 0;
  const legg = (r, plass) => { const nye = r.del.map(([id]) => id.split('|')).filter((v) => !v.some((x) => ut.has(x))).map((v) => v[k.tilfeldig(v.length)]); if (ut.size + nye.length > plass || alk + nye.filter(medAlkohol).length > 6) return false; nye.forEach((x) => { ut.add(x); if (medAlkohol(x)) alk++; }); return true; };
  let n = 0; for (const r of uten) if (n < 2 && legg(r, 8)) n++; n = 0; for (const r of med) if (n < 2 && legg(r, 12)) n++;
  for (const x of k.stokk(GODE)) { if (ut.size >= 13) break; if (ut.has(x) || (medAlkohol(x) && alk >= 6)) continue; if (medAlkohol(x)) alk++; ut.add(x); }
  for (const x of k.stokk(RARE).slice(0, 3)) ut.add(x);
  return k.stokk([...ut]);
}
// To ting på hylla som er bestevenner: hjelpen Nissen hvisker i den andre omgangen. Helst noe uten alkohol
function venner(k, hylle) { const l = []; for (const a of hylle) for (const b of hylle) if (a < b && !medAlkohol(a) && !medAlkohol(b)) l.push([passer(a, b) + k.rnd() * .12, a, b]); l.sort((x, y) => y[0] - x[0]); return l[0] ? l[0].slice(1) : []; }
export const mulige = (hylle) => OPPSKRIFTER.filter((r) => r.del.every(([id]) => id.split('|').some((x) => hylle.includes(x))));
export { hylleFri, hylleTil };

function velgBestilling(k) { // annenhver gang med og uten alkohol, og aldri den samme to ganger på en kveld. Den aller første er en av de to familien kjenner best
  const s = (k.show.drink ||= { n: 0, brukt: [] }), alk = s.n % 2 === 0; let l = BESTILLES.filter((r) => !!r.alk === alk && !s.brukt.includes(r.id)); if (!l.length) { l = BESTILLES.filter((r) => !!r.alk === alk); s.brukt = s.brukt.filter((id) => !l.some((r) => r.id === id)); }
  if (!s.n) l = l.filter((r) => ['cosmopolitan', 'gintonic'].includes(r.id)); const r = l[k.tilfeldig(l.length)]; s.n++; s.brukt.push(r.id); return r;
}
const ANTALL = ['', 'Én ting', 'To ting', 'Tre ting', 'Fire ting', 'Fem ting', 'Seks ting'];

const nyttGlass = (r) => ({ a: [], is: 0, mk: 0, mx: 0, gl: 1, py: -1, kl: 0, nr: 0, r });
const valgene = (b, frø = 0) => ({ is: b.is, miks: b.mk, mx: b.mx, glass: b.gl, pynt: b.py, frø });
const antall = (b) => b.a.reduce((s, x) => s + x[1], 0);
const faseTil = (L, t, f, ms) => { L.f = f; L.t0 = Math.round(t); L.til = Math.round(t + ms); };

const innhold = (a) => { const t = {}; for (const [id, n] of a) t[id] = (t[id] || 0) + n; return Object.entries(t).sort((x, y) => y[1] - x[1]).map(([id]) => VARE[id].navn.toLowerCase()); };
const tipsNaa = (L, t) => (L.r ? (t - L.t0 >= TID.venner ? L.venner : []) : L.tips.filter((_, i) => t - L.t0 >= TID.tips[i]));
// Dømmer alle glassene i omgangen, trekker for drypp og setter dem i rekkefølge
function smakAlle(k, L) {
  const navn = new Set(), D = [];
  for (const p of k.pids) {
    const b = L.b[p]; if (!b || !b.a.length) continue; let d, frø = 0;
    do { const v = valgene(b, frø); d = L.r ? smakspoeng(b.a, v) : bestillingspoeng(b.a, v, L.best); frø++; } while (navn.has(d.navn) && !d.kjent && !/^Nesten/.test(d.navn) && frø < 12); navn.add(d.navn);
    const inn = Object.entries(L.gift).filter(([av, g]) => g[0] === p && g[2] === L.r && k.pids.includes(av)), rent = d.poeng; let naa = rent, ord = d.grunn, reak = d.reaksjon; const sab = [];
    for (const [av, [, hva]] of inn) { const x = drypp(b.a, hva), f = naa; naa = Math.max(1, Math.min(100, naa + x.n)); if (rent - naa > 40) naa = rent - 40; sab.push([av, hva]); if (x.n > 0) { ord = x.grunn; continue; } const tap = Math.min(TYV, Math.round(verdi(L.r, f) - verdi(L.r, naa))); if (tap > 0) L.tyv[av] = (L.tyv[av] || 0) + tap; reak = { tran: 'aesj', salt: 'sur', chili: 'sterk' }[hva]; }
    L.p[L.r][p] = naa; const mot = sab.length ? MOTIV[k.tilfeldig(MOTIV.length)] : '';
    const rein = lag(b.a, valgene(b)), bob = b.a.some(([id], i) => VARE[id].smak.boble > .3 && !(b.mk === 1 && i < b.mx)) ? 1 : 0;
    D.push({ p, navn: d.navn, poeng: naa, grunn: ord, lag: rein, glass: b.gl, pynt: b.py, is: b.is, boble: bob, varm: b.a.some(([id]) => VARE[id].varm) && !b.is ? 1 : 0, sabotasje: sab, mot, inn: innhold(b.a), tapt: Math.max(0, rent - naa), reaksjon: naa >= 84 ? 'himmelsk' : reak, kjent: d.kjent ? 1 : 0, _: k.rnd() });
  }
  D.sort((a, b) => a.poeng - b.poeng || a._ - b._).forEach((d) => { delete d._; });
  return D;
}

export default {
  id: 'drink', navn: 'Drinkmesteren', regel: 'Miks den beste drinken i smug. Nissen smaker og dømmer, og klassikere gir bonus!',
  tid: (k) => Math.ceil((2 * TID.bestill + TID.miks[0] + TID.miks[1] + 2 * lengder(k.pids.length).reduce((a, b) => a + b, 0) + TID.mellom + TID.hale) / 1000 + 1.5),
  fasitTid: 11, spenn: 0, antall: 1, minSpillere: 1, hz: 10, mobilHver: 2,
  start(k) {
    const r = velgBestilling(k), n = r.del.length, tips = k.stokk(r.del.map(([id]) => id.split('|')[0])).slice(0, n > 3 ? 2 : 1);
    const fri = hylleFri(k), L = { r: 0, f: 'bestill', t0: 0, til: TID.bestill, best: r.id, tips, hylle: [hylleTil(k, r), fri], venner: venner(k, fri), best_: { navn: r.navn, setning: `Én ${midt(r)}, takk!`, ord: r.ord, antall: ANTALL[n] || `${n} ting`, alk: r.alk ? 1 : 0 }, b: {}, gift: {}, tyv: {}, p: [{}, {}], topp: [], D: [], i: 0 };
    for (const p of k.pids) L.b[p] = nyttGlass(0); return L;
  },
  apent: (L) => ({ hylle: L.hylle[L.r], bestilling: L.r ? null : L.best_, r: L.r }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || L.f !== 'miks') return; const b = (L.b[pid] ||= nyttGlass(L.r)); if (b.r !== L.r) return;
    if (Number.isInteger(v.nr) && v.nr > b.nr && v.nr < 1e6) b.nr = v.nr;
    if (v.a === 'gift') { // én gang per kveldsrunde, også etter at egen drink er servert
      if (L.gift[pid] || !HVA.includes(v.hva) || typeof v.til !== 'string' || v.til === pid || !k.pids.includes(v.til)) return; L.gift[pid] = [v.til, v.hva, L.r]; return;
    }
    if (b.kl) return;
    if (v.a === 'hell') { const id = L.hylle[L.r][heltall(v.i, 0, 15)]; if (!id || antall(b) >= MAKS) return; const s = b.a[b.a.length - 1]; if (s && s[0] === id && b.mx < b.a.length) s[1]++; else b.a.push([id, 1]); k.hendelse({ t: 'hell', p: pid, f: VARE[id].farge }); }
    else if (v.a === 'is') b.is = v.v ? 1 : 0;
    else if (v.a === 'miks') { const m = heltall(v.v, 1, 2); if (m && b.a.length) { b.mk = m === 1 || b.mk === 1 ? 1 : 2; b.mx = b.a.length; } }
    else if (v.a === 'glass') b.gl = heltall(v.v, 0, 5) ?? b.gl;
    else if (v.a === 'pynt') b.py = heltall(v.v, -1, 5) ?? b.py;
    else if (v.a === 'tom') { b.a = []; b.mk = 0; b.mx = 0; }
    else if (v.a === 'server' && b.a.length) { b.kl = 1; k.svart(pid); k.hendelse({ t: 'server', p: pid }); }
  },
  tikk(k, L, t) {
    if (L.f === 'miks' && L.til - t > TID.server && k.alleSvart()) L.til = Math.round(t + TID.server); // alle har servert
    if (L.f === 'smak') { const d = L.D[L.i], u = t - L.i0, D = L.len[L.i]; if (d && !L.dom && u >= D * .5) { L.dom = 1; k.hendelse({ t: 'dom', p: d.p, poeng: d.poeng }); } if (u >= D && L.i < L.D.length - 1) { L.i++; L.i0 = Math.round(L.i0 + D); L.dom = 0; k.hendelse({ t: 'smak', p: L.D[L.i].p }); } }
    if (t < L.til) return false;
    if (L.f === 'bestill') return faseTil(L, L.til, 'miks', TID.miks[L.r]), false;
    if (L.f === 'miks') {
      L.D = smakAlle(k, L); L.len = lengder(L.D.length); L.i = 0; L.i0 = L.til; L.dom = 0; for (const d of L.D) L.topp.push({ p: d.p, poeng: d.poeng, r: L.r, navn: d.navn, lag: d.lag, glass: d.glass, pynt: d.pynt, is: d.is, boble: d.boble, varm: d.varm, inn: d.inn });
      if (L.D.length) { k.hendelse({ t: 'smak', p: L.D[0].p }); return faseTil(L, L.til, 'smak', L.len.reduce((a, b) => a + b, 0)), false; }
      L.f = 'smak'; // ingen har helt noe i glasset: rett videre
    }
    if (L.f === 'smak' && L.r) return faseTil(L, L.til, 'slutt', TID.hale), false;
    if (L.f === 'smak') return faseTil(L, L.til, 'mellom', TID.mellom), false;
    if (L.f === 'mellom') { L.r = 1; for (const p of k.pids) L.b[p] = nyttGlass(1); k.ikkeSvart(); k.apentEndret(); return faseTil(L, L.til, 'bestill', TID.bestill), false; }
    return true;
  },
  tv(k, L, t) {
    const m = { f: L.f === 'slutt' ? 'smak' : L.f, r: L.r, ig: Math.max(0, Math.round(L.til - t)) }, med = k.pids.filter((p) => L.b[p]);
    if (L.f === 'miks') { m.g = {}; m.gl = {}; m.kl = []; m.is = []; m.py = {}; for (const p of med) { const b = L.b[p]; m.g[p] = lag(b.a, valgene(b)); m.gl[p] = b.gl; if (b.kl) m.kl.push(p); if (b.is) m.is.push(p); if (b.py >= 0) m.py[p] = b.py; } m.tips = tipsNaa(L, t).map((id) => VARE[id].navn); }
    if (L.f === 'smak' || L.f === 'slutt') { const d = L.D[L.i]; m.i = L.i; m.n = L.D.length; m.u = Math.max(0, Math.round(t - L.i0)); m.D = L.len[L.i] || 1; if (d) m.d = d; m.far = Object.fromEntries(L.D.slice(0, L.i).map((x) => [x.p, x.poeng])); }
    return m;
  },
  mobil(k, L, pid, t) {
    const b = L.b[pid] || nyttGlass(L.r), m = { f: L.f === 'slutt' ? 'smak' : L.f, r: L.r, ig: Math.max(0, Math.round(L.til - t)) };
    if (L.f === 'bestill' || L.f === 'miks') Object.assign(m, { a: b.a, is: b.is, mk: b.mk, mx: b.mx, gl: b.gl, py: b.py, kl: b.kl, nr: b.nr });
    if (L.f === 'miks') m.tips = tipsNaa(L, t);
    if (L.gift[pid]) m.gift = L.gift[pid].slice(0, 2);
    if (L.f === 'smak' || L.f === 'slutt') { const i = L.D.findIndex((d) => d.p === pid), vist = i >= 0 && (i < L.i || (i === L.i && t - L.i0 >= L.len[i] * .5)); m.i = L.i; m.n = L.D.length; m.min = i; if (L.D[L.i]) m.p = L.D[L.i].p; if (vist) { const d = L.D[i]; m.d = { navn: d.navn, poeng: d.poeng, grunn: d.grunn, sab: d.sabotasje, tapt: d.tapt }; } }
    return m;
  },
  fasit(k, L) {
    const gi = {}, rekke = [], her = new Set(k.pids); let topp = null;
    if (!L.ferdig && ['miks'].includes(L.f) && k.pids.some((p) => L.b[p]?.a.length)) { L.D = smakAlle(k, L); for (const d of L.D) L.topp.push({ p: d.p, poeng: d.poeng, r: L.r, navn: d.navn, lag: d.lag, glass: d.glass, pynt: d.pynt, is: d.is, boble: d.boble, varm: d.varm, inn: d.inn }); } // fristen gikk ut midt i miksingen
    const sum = (p) => [0, 1].map((r) => { const x = L.p[r][p]; return x === undefined ? 0 : Math.max(40, Math.round(verdi(r, x) / 10) * 10); });
    for (const x of L.topp) if (her.has(x.p) && (!topp || x.poeng > topp.poeng || (x.poeng === topp.poeng && (x.r > topp.r || (x.r === topp.r && k.spiller(x.p).poeng < k.spiller(topp.p).poeng))))) topp = x;
    for (const p of k.pids) { const [a, b] = sum(p), s = a + b + (L.tyv[p] ? Math.round(L.tyv[p] / 10) * 10 : 0) + (topp?.p === p ? BONUS : 0); gi[p] = Math.min(1500, s); rekke.push([p, a, b, gi[p]]); }
    rekke.sort((x, y) => y[3] - x[3]); const r = OPPSKRIFT[L.best];
    return { gi, rekke, tyv: Object.fromEntries(Object.entries(L.tyv).filter(([p, n]) => her.has(p) && n > 0).map(([p, n]) => [p, Math.round(n / 10) * 10])), best: topp && { p: topp.p, navn: topp.navn, lag: topp.lag, glass: topp.glass, pynt: topp.pynt, is: topp.is, boble: topp.boble, varm: topp.varm, poeng: topp.poeng, inn: topp.inn }, oppskrift: { navn: r.navn, linjer: r.linjer, metode: r.metode } };
  },
};
export { likhet };
