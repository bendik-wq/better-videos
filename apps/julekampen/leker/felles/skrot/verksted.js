// Byggefasen på serveren: haugene, farkostene, gravingen, teipen og tyveriet. Felles for alle byggelekene.
// L.v[pid] = { h: haugen [[nr, id]], c: farkosten [[nr, id, x, y, teip]], g: ganger igjen å grave, t: teip igjen, kl: har stjålet, tapt: antall deler stjålet fra deg, ok: ferdig, rort: har rørt noe }
import { DELER, IDER, KODE, MAKS, sitter, fastAv, settPaa, lurPlass, pakk } from './deler.js';
const av = (...s) => IDER.filter(i => s.includes(DELER[i].slag)), helt = x => Number.isInteger(x) && x >= 0 && x < 1e6;
export const HAUG = 8, GRAV = 3;
export const nett = c => c.map(q => q.slice(1)); // uten numrene, slik fysikken vil ha den
// Haugen har alltid tre motorer og noe til resten, så ingen blir sittende med åtte sofaer. ekstra: { id: vekt } gjør en del vanligere i én lek. uten: deler som ikke er med.
export function nyHaug(k, L, { ekstra = {}, uten = [], motorer = 3 } = {}) {
  const trekk = l => { const m = l.filter(i => !uten.includes(i)), v = m.map(i => ekstra[i] ?? 1), sum = v.reduce((a, b) => a + b, 0); let r = k.rnd() * sum; for (let i = 0; i < m.length; i++) if ((r -= v[i]) < 0) return m[i]; return m[m.length - 1]; }, ut = [], ta = l => { let id = trekk(l); for (let i = 0; i < 6 && ut.includes(id); i++) id = trekk(l); ut.push(id); };
  for (let i = 0; i < motorer; i++) ta(av('motor')); ta(av('nese')); ta(av('finne')); ta(av('finne', 'kropp')); ta(av('bunn', 'kropp')); ta(av('topp', 'joker', 'bunn')); while (ut.length < HAUG) ta(IDER);
  return k.stokk(ut).map(id => [L.nr = (L.nr || 0) + 1, id]);
}
export const nySpiller = (k, L, sort) => ({ h: nyHaug(k, L, sort), c: [], g: GRAV, t: 1, kl: 0, tapt: 0, ok: 0, rort: 0 });
const iHaug = (s, q) => { if (s.h.length >= 16) s.h.shift(); s.h.push([q[0], q[1]]); }, losne = (R, s) => { const inne = sitter(R, nett(s.c)); s.c = s.c.filter((q, i) => { if (inne.has(i)) return true; iHaug(s, q); if (q[4]) s.t = 1; return false; }); }; // det som ikke henger fast lenger, faller ned i haugen igjen

// Meldinger fra mobilen: { s: nr, x, y } sett (uten x, y velger vi plass) · { b: nr } ta av · { g: 1 } grav · { t: nr } teip fast · { k: [pid, nr] } stjel · { f: 0/1 } ferdig
export function byggInn(k, L, R, pid, v, { stjele = false, sort, ventStjel = 0 } = {}) {
  const s = L.v[pid]; if (!s || !v || typeof v !== 'object') return null; if (helt(v.i)) s.i = v.i; // nummeret på grepet, så mobilen vet hvilke bilder som er eldre enn det den nettopp gjorde
  if (helt(v.s)) {
    const i = s.h.findIndex(q => q[0] === v.s), j = s.c.findIndex(q => q[0] === v.s); if (i < 0 && j < 0) return null; const id = (i < 0 ? s.c[j] : s.h[i])[1], rest = j < 0 ? s.c : s.c.filter((_, n) => n !== j);
    if (i >= 0 && s.c.length >= MAKS) return null; const p = helt(v.x) && helt(v.y) ? [v.x, v.y] : lurPlass(R, nett(fastAv(R, rest)), id), ny = p && settPaa(R, rest, [v.s, id, p[0], p[1], j < 0 ? 0 : s.c[j][4]]); if (!ny) return null;
    s.c = ny.c; if (i >= 0) s.h.splice(i, 1); for (const q of ny.falt) { iHaug(s, q); if (q[4]) s.t = 1; } s.rort = 1; s.ok = 0; return { t: 'satt', id };
  }
  if (helt(v.b)) { const j = s.c.findIndex(q => q[0] === v.b); if (j < 0) return null; const [q] = s.c.splice(j, 1); if (q[4]) s.t = 1; iHaug(s, q); losne(R, s); s.rort = 1; s.ok = 0; return { t: 'av', id: q[1] }; }
  if (v.g === 1) { if (!s.g) return null; s.g--; s.h = nyHaug(k, L, sort); s.rort = 1; s.ok = 0; return { t: 'rot' }; }
  if (helt(v.t)) { const q = s.c.find(q => q[0] === v.t); if (!q) return null; if (q[4]) { q[4] = 0; s.t = 1; return null; } s.c.forEach(x => x[4] = 0); q[4] = 1; s.t = 0; s.rort = 1; return { t: 'teip' }; }
  if (stjele && Array.isArray(v.k) && !s.kl && !ventStjel) {
    const [offer, nr] = v.k, o = typeof offer === 'string' && offer !== pid && k.pids.includes(offer) ? L.v[offer] : null; if (!o || !helt(nr) || o.tapt >= taal(k)) return null; const j = o.c.findIndex(q => q[0] === nr); if (j < 0 || o.c[j][4]) return null;
    const [q] = o.c.splice(j, 1); losne(R, o); o.tapt++; o.ok = 0; o.h.push([L.nr = (L.nr || 0) + 1, 'isopor']); s.h.push([q[0], q[1]]); s.kl = 1; s.rort = 1; return { t: 'stjal', id: q[1], fra: offer }; // den som blir frastjålet, får en isoporboks å trøste seg med
  }
  if (v.f === 1 || v.f === 0) s.ok = v.f && s.c.length ? 1 : 0;
  return null;
}
export const taal = k => k.pids.length > 4 ? 2 : 1; // så mange deler kan én farkost miste til tyver
// Den som ikke rekker noe, får hjelp av Nissen: den første motoren i haugen skrus på.
export function nodhjelp(R, s) { if (s.c.length) return; const i = s.h.findIndex(q => DELER[q[1]].slag === 'motor'); if (i < 0) return; const [q] = s.h.splice(i, 1), p = lurPlass(R, [], q[1]); if (p) s.c.push([q[0], q[1], ...p, 0]); }
export const tilMobil = s => ({ hg: s.h.map(q => q[0] + KODE[q[1]]).join(' '), c: s.c.map(q => [q[0], KODE[q[1]], q[2], q[3], q[4]].join(',')).join(' '), g: s.g, te: s.t, ok: s.ok, i: s.i || 0 });
// Hvem kan man stjele fra? Høyst ti, de beste først. liste: pid-er i rekkefølge.
export const ofre = (k, L, pid, liste) => liste.filter(p => p !== pid && L.v[p]?.c.length && L.v[p].tapt < taal(k)).slice(0, 10).map(p => [p, L.v[p].c.map(q => [q[0], KODE[q[1]], q[2], q[3], q[4]].join(',')).join(' ')]);
export const tilTv = s => pakk(nett(s.c));
