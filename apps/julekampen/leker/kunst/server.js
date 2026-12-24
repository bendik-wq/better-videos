// Verdens verste tegning: alle tegner det samme motivet så stygt de kan, Kullnissen dømmer i galleriet, og så stemmer alle på den verste.
import { MOTIV } from './motiver.js';
import { dom } from './dommer.js';
import { replikk } from './replikker.js';
import { TEGN, LUFT, AAPNE, STEM, SLUTT, DOMT, plan } from './tid.js';
import { blekk, samle, les, smaa, MAKS, PER } from './strek.js';
const heltall = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, VIS = 24;
const taket = n => n <= 24 ? MAKS : Math.floor(82000 / n); // hele tilstanden må holde seg under 100 000 tegn
const smaaHusk = new Map(); // de små utgavene regnes ut én gang
const liten = d => { let s = smaaHusk.get(d); if (s == null) { if (smaaHusk.size > 90) smaaHusk.clear(); smaaHusk.set(d, s = smaa(d)); } return s; };
// Bildene en spiller kan stemme på: alle andres med noe på. Er det over 24, får hver sitt utvalg, slik at alle bildene vises like mange ganger.
function valgbare(L, pid) { const a = L.rekke.flatMap((p, i) => p !== pid && L.dom[p].g !== 'tomt' ? [i] : []); if (a.length <= VIS) return a; const m = L.rekke.indexOf(pid), s = Math.max(0, a.findIndex(i => i > m)); return Array.from({ length: VIS }, (_, j) => a[(s + j) % a.length]).sort((x, y) => x - y); }
function tilGalleri(k, L, t) {
  const v = {}, tomme = k.pids.filter(p => L.dom[p].g === 'tomt' && k.paa(p)).slice(0, 2); for (const p of k.pids) v[p] = L.dom[p].s + k.rnd() * 70; // de styggeste kommer oftest mot slutten
  L.rekke = k.pids.filter(p => L.dom[p].g !== 'tomt' || tomme.includes(p)).sort((a, b) => v[a] - v[b]); if (!L.rekke.length) L.rekke = k.pids.slice(0, 1);
  L.pl = plan(L.rekke.length); const brukt = []; for (const p of L.rekke) L.dom[p].x = replikk(L.m, L.dom[p], brukt, k.rnd); L.f = 'galleri'; L.t0 = t; L.g = -1; k.apentEndret();
}
const gruppe = (L, t) => Math.floor((t - L.t0 - AAPNE) / L.pl.per);
// Neste biter av tegningene fra pekeren [nr, plass], høyst maks tegn og bare til og med bilde nr til
function biter(L, pk, til, maks) { const ut = []; while (maks > 40 && pk[0] <= til && pk[0] < L.rekke.length) { const d = L.b[L.rekke[pk[0]]] || '', s = d.slice(pk[1], pk[1] + maks - 20); if (s) { ut.push([pk[0], pk[1], s]); pk[1] += s.length; maks -= s.length + 20; } if (pk[1] >= d.length) { pk[0]++; pk[1] = 0; } } return ut; }

export default {
  id: 'kunst', navn: 'Verdens verste tegning', regel: 'Tegn motivet så stygt du klarer. Dommeren og dere andre kårer den verste!',
  tid: k => { const { g, per } = plan(k.pids.length); return Math.ceil((TEGN + LUFT + 700 + AAPNE + g * per + STEM + SLUTT) / 1000); },
  fasitTid: 12, spenn: 2.6, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) { return { f: 'tegn', t0: 0, m: k.trekk(MOTIV.length), d: Object.fromEntries(k.pids.map(p => [p, []])), maks: taket(k.pids.length), b: {}, dom: {}, rekke: [], pl: null, st: {}, valgt: 0, sendt: [0, 0], om: [0, 0], th: {}, klem: {}, g: -1 }; },
  apent: L => ({ f: L.f, m: L.m, ...(L.rekke.length ? { rekke: L.rekke, b: L.pl.b, per: L.pl.per, len: L.rekke.map(p => (L.b[p] || '').length) } : {}) }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    if (v.hei === 1) { // mobilen har koblet seg til igjen: send tegningen eller bildene på nytt
      if (t < (L.klem[pid] || 0)) return; L.klem[pid] = t + 900; if (L.f !== 'tegn') { L.th[pid] = 0; return; } const l = L.d[pid]; if (!l) return; let i = 0, o = 0, n = 0;
      do { const d = []; let m = 2000; while (m > 60 && i < l.length) { const s = l[i], p = s.p.slice(o, o + (m - 40 & ~1)); d.push([s.id, s.f, s.b, o, p]); o += p.length; m -= p.length + 40; if (o >= s.p.length) { i++; o = 0; } } k.til(pid, { alt: d, forst: n ? 0 : 1, ferdig: i >= l.length ? 1 : 0 }); } while (i < l.length && ++n < 8); return;
    }
    if (L.f === 'tegn' || (L.f === 'luft' && t - L.t0 < 600)) {
      const l = L.d[pid]; if (!l) return;
      if (Array.isArray(v.d)) for (const e of v.d.slice(0, 60)) {
        if (!Array.isArray(e)) return; const [id, f, b, o, p] = e; if (!heltall(id, 1, 1e6) || !heltall(f, 0, 5) || !heltall(b, 0, 1) || !heltall(o, 0, MAKS) || typeof p !== 'string' || p.length > MAKS || p.length % 2 || !/^[\w-]+$/.test(p)) return;
        const s = l[l.length - 1], brukt = blekk(l); if (s?.id === id) { if (o !== s.p.length || brukt + p.length > L.maks) return; s.p += p; } else { if (o || p.length < 4 || (s && id < s.id) || brukt + p.length + PER > L.maks) return; l.push({ id, f, b, p }); }
      }
      if (v.angre && l[l.length - 1]?.id === v.angre) l.pop(); if (v.visk === 1) l.length = 0; return;
    }
    if (L.f === 'galleri') { if (heltall(v.r, 0, 2) && t >= (L.klem[pid] || 0)) { L.klem[pid] = t + 650; k.hendelse({ t: 'reak', p: pid, i: v.r }); } return; }
    if (L.f === 'stem' && heltall(v.v, 0, L.rekke.length - 1)) { const p = L.rekke[v.v]; if (L.st[pid] === p || !valgbare(L, pid).includes(v.v)) return; if (!L.st[pid]) k.hendelse({ t: 'stemte', p: pid }); L.st[pid] = p; L.valgt = t; k.svart(pid); }
  },
  tikk(k, L, t) {
    const s = t - L.t0; L.ut = [];
    if (L.f === 'tegn') { if (s >= TEGN) { L.f = 'luft'; L.t0 = t; k.hendelse({ t: 'stopp' }); k.apentEndret(); } return false; }
    if (L.f === 'luft') { // de siste strekene får komme fram, og så dømmes fire bilder i tikket
      if (s < 600) return false; let n = 4; for (const p of k.pids) if (!L.dom[p] && n-- > 0) { L.b[p] = samle(L.d[p] || []); delete L.d[p]; const d = dom(L.m, les(L.b[p])); L.dom[p] = { s: d.s, g: d.g, farge: d.farge, bred: d.bred ? 1 : 0 }; if (d.g === 'tomt') L.b[p] = ''; }
      if (s >= LUFT && k.pids.every(p => L.dom[p])) tilGalleri(k, L, t); return false;
    }
    if (L.f === 'galleri') {
      const g = gruppe(L, t), { b } = L.pl; L.ut = biter(L, L.sendt, (g + 2) * b - 1, 5200); if (!L.ut.length && g > 0) { if (L.om[0] >= Math.min(L.rekke.length, g * b)) L.om = [0, 0]; L.ut = biter(L, L.om, g * b - 1, 900); }
      const vn = L.varm = (L.varm ?? -1) + 1; if (vn < L.rekke.length) liten(L.b[L.rekke[vn]] || ''); // de små bildene regnes ut ett for ett i god tid
      if (g !== L.g) { L.g = g; if (g >= 0 && g < L.pl.g) k.hendelse({ t: 'opp', g }); } if (g >= L.pl.g) { L.f = 'stem'; L.t0 = t; L.valgt = t; k.hendelse({ t: 'stem' }); k.apentEndret(); } this.smaa(k, L, t); return false;
    }
    this.smaa(k, L, t); L.ut = biter(L, L.sendt, 99, 5200); if (!L.ut.length) { if (L.om[0] >= L.rekke.length) L.om = [0, 0]; L.ut = biter(L, L.om, 99, 1500); }
    const her = k.pids.filter(p => k.paa(p) && valgbare(L, p).length); return s >= STEM || (s > 4000 && t - L.valgt > 1300 && her.every(p => L.st[p]));
  },
  // De små bildene går til mobilene mot slutten av galleriet, noen få i hver melding
  smaa(k, L, t) {
    if (L.f === 'galleri' && t - L.t0 - AAPNE < L.pl.g * L.pl.per - 1300) return;
    for (const p of k.pids) { if (!k.paa(p)) continue; const v = valgbare(L, p); let i = L.th[p] || 0; if (i >= v.length) continue; const b = []; let n = 60; while (i < v.length) { const s = liten(L.b[L.rekke[v[i]]] || ''); if (b.length && n + s.length + 12 > 2300) break; b.push([v[i], s]); n += s.length + 12; i++; } L.th[p] = i; k.til(p, { b, n: v.length }); }
  },
  tv(k, L, t) {
    const ft = Math.round(t - L.t0), m = { f: L.f, ft }; if (L.f === 'tegn') { m.ig = Math.max(0, TEGN - ft); m.n = Object.fromEntries(k.pids.map(p => [p, Math.round((L.d[p] || []).reduce((a, s) => a + s.p.length, 0) / 8)])); m.sf = Object.fromEntries(k.pids.flatMap(p => { const l = L.d[p], s = l?.[l.length - 1]; return s ? [[p, s.f]] : []; })); return m; }
    if (L.ut?.length) m.d = L.ut; if (L.f === 'luft') return m;
    if (L.f === 'galleri') { const g = gruppe(L, t), u = t - L.t0 - AAPNE - g * L.pl.per; m.g = g; m.u = Math.round(u); m.dom = g < 0 ? [] : L.rekke.slice(g * L.pl.b, (g + 1) * L.pl.b).flatMap((p, i) => u >= DOMT + i * 260 ? [[g * L.pl.b + i, L.dom[p].s, L.dom[p].x]] : []); return m; }
    m.ig = Math.max(0, STEM - ft); m.st = k.pids.filter(p => L.st[p]); m.av = k.pids.filter(p => k.paa(p) && valgbare(L, p).length).length; return m;
  },
  mobil(k, L, pid, t) {
    const ft = Math.round(t - L.t0), m = { f: L.f, ft };
    if (L.f === 'tegn' || L.f === 'luft') { const l = L.d[pid] || [], s = l[l.length - 1]; return { ...m, ig: L.f === 'tegn' ? Math.max(0, TEGN - ft) : 0, maks: L.maks, siste: s ? [s.id, s.p.length, l.length] : [0, 0, 0] }; }
    const nr = L.rekke.indexOf(pid), g = gruppe(L, t), min = nr < 0 ? -1 : Math.floor(nr / L.pl.b), sett = L.f === 'stem' || (min >= 0 && (min < g || (min === g && t - L.t0 - AAPNE - g * L.pl.per >= DOMT)));
    if (L.f === 'galleri') return { ...m, g, ant: L.pl.g, nr, paa: min >= 0 && min === g ? 1 : 0, ...(sett && L.dom[pid] ? { s: L.dom[pid].s, x: L.dom[pid].x } : {}) };
    return { ...m, ig: Math.max(0, STEM - ft), v: L.st[pid] ? L.rekke.indexOf(L.st[pid]) : -1, n: valgbare(L, pid).length };
  },
  fasit(k, L) {
    const gi = {}, med = L.rekke.filter(p => k.pids.includes(p)), st = {}; for (const p of k.pids) if (L.st[p] && k.pids.includes(L.st[p])) st[L.st[p]] = (st[L.st[p]] || 0) + 1;
    const D = p => L.dom[p] || { s: 0, g: 'tomt' }, topp = Math.max(1, ...Object.values(st)), ekte = med.filter(p => D(p).g !== 'tomt'), sum = p => D(p).g === 'tomt' ? 30 : 100 + D(p).s * 4.3 + (st[p] || 0) / topp * 480;
    const r = [...ekte].sort((a, b) => sum(b) - sum(a) || (st[b] || 0) - (st[a] || 0) || D(b).s - D(a).s), verst = r[0] || null, finest = r.length > 1 ? r.slice(1).sort((a, b) => D(a).s - D(b).s || (st[a] || 0) - (st[b] || 0))[0] : null;
    for (const p of k.pids) gi[p] = L.dom[p] && (L.b[p] || L.st[p] || D(p).g !== 'tomt') ? sum(p) : 0; if (verst) gi[verst] += 90; if (finest) gi[finest] += 100; for (const p of k.pids) { if (L.st[p] && L.st[p] === verst) gi[p] += 50; gi[p] = Math.min(1480, Math.round(gi[p] / 10) * 10); }
    if (verst) gi[verst] = Math.max(gi[verst], 20 + Math.max(0, ...k.pids.filter(p => p !== verst).map(p => gi[p]))); // den verste skal alltid få mest
    return { gi, m: L.m, verst, finest, x: verst ? D(verst).x : '', r: med.map(p => [p, D(p).s, st[p] || 0]), traff: k.pids.filter(p => L.st[p] && L.st[p] === verst), d: [verst, finest].map(p => p ? L.b[p] || '' : ''), nr: [verst, finest].map(p => L.rekke.indexOf(p)) };
  },
};
