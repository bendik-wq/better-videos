// Snøtegneren: én tegner med fingeren, resten gjetter så mange ganger de vil. Tegningen vokser fram på en svær isflate på TV-en.
import ORD, { sjekk } from './ord.js';
import { blekk, MAKS, PER } from './strek.js';
const TID = 55, VELG = 5000, TREG = 9000, BORTE = 4500, MIN = 17000, PEN = 3400, OM = 620;
const spredt = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
const stor = o => o[0].toUpperCase() + o.slice(1), heltall = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const gjettere = (k, L) => k.pids.filter(p => p !== L.tegner), riktige = (k, L) => L.rett.map(r => r[0]).filter(p => k.pids.includes(p) && p !== L.tegner);

// Køen av tegnere. Hver omgang får sin egen faste plass i en rekkefølge som er lik i alle omganger, så ingen tegner to ganger før alle har prøvd.
function ko(k) {
  const r = [...k.pids].sort((a, b) => spredt(a) - spredt(b) || (a < b ? -1 : 1)), n = r.length, ant = Math.max(1, k.antall || 1), plan = r.slice(0, ant), rest = r.slice(ant), q = k.q % n;
  const ut = [r[q], ...rest.slice(k.q % Math.max(1, rest.length)), ...rest.slice(0, k.q % Math.max(1, rest.length)), ...plan.filter(p => p !== r[q])]; return [...ut.filter(k.paa), ...ut.filter(p => !k.paa(p))];
}
function valg(k, brukt) { // hver omgang har sine egne ord, og de blir vanskeligere
  const n = ORD.length, [lo, hi] = [[0, .45], [.2, .72], [.42, 1]][k.q % 3], a = ORD.flatMap((_, i) => i % 3 === k.q % 3 && i >= lo * n && i < hi * n && !brukt.includes(i) ? [i] : []).sort((x, y) => x - y), m = a.length >> 1; return [a[k.tilfeldig(m)], a[m + k.tilfeldig(a.length - m)]];
}
function nyTegner(k, L, pid, t) { L.tegner = pid; L.valg = valg(k, L.brukt); L.brukt.push(...L.valg); Object.assign(L, { fase: 'velg', t0: t, ord: -1, apne: [], rekkefolge: [], strek: [], sendt: [0, 0], om: [0, 0], iv: 1, begynt: 0, borte: 0, rett: [] }); }
function velg(k, L, i, t) { L.ord = L.valg[i]; L.fase = 'tegn'; L.t0 = t; const o = ORD[L.ord][0]; L.rekkefolge = k.stokk([...o].flatMap((c, j) => /[a-zæøå]/i.test(c) ? [j] : [])); k.hendelse({ t: 'start' }); }
const maske = L => L.ord < 0 ? '' : [...stor(ORD[L.ord][0])].map((c, i) => /[a-zæøå]/i.test(c) && !L.apne.includes(i) ? '_' : c).join('');
// Gir pennen videre når tegneren er borte eller ikke kommer i gang. false når det er for sent.
function videre(k, L, t) {
  if (t > TID * 1000 - MIN || L.bytter >= 3) return false; const gml = L.tegner; L.vart.push(gml); const n = L.ko.find(p => k.pids.includes(p) && !L.vart.includes(p) && k.paa(p)); if (!n) return false;
  L.bytter++; nyTegner(k, L, n, t); k.ikkeSvart(); k.hendelse({ t: 'bytte', p: n, fra: gml }); k.apentEndret(); return true;
}
function biter(L, peker, maks) { // neste biter av tegningen fra pekeren, høyst maks tegn
  const ut = []; while (maks > 20 && peker[0] < L.strek.length) { const s = L.strek[peker[0]], p = s.p.slice(peker[1], peker[1] + (maks - 20 & ~1)); if (p) { ut.push([s.id, s.f, s.b, peker[1], p]); peker[1] += p.length; maks -= p.length + 20; } if (peker[1] >= s.p.length) { if (peker[0] === L.strek.length - 1) break; peker[0]++; peker[1] = 0; } } return ut;
}

export default {
  id: 'tegn', navn: 'Snøtegneren', regel: 'Én tegner på mobilen, resten gjetter ordet. Jo raskere noen skjønner det, jo mer får begge.',
  tid: TID, fasitTid: 9, spenn: 0, antall: 3, minSpillere: 3, hz: 10, mobilHver: 2,
  start(k) { const L = { ko: ko(k), vart: [], brukt: [], bytter: 0, prov: {}, sist: {}, klem: {} }; nyTegner(k, L, L.ko[0], 0); L.forst = L.tegner; return L; },
  apent: L => ({ tegner: L.tegner }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v) || L.fase === 'slutt') return;
    if (pid === L.tegner) {
      if (v.hei === 1) { if (t < (L.klem[pid] || 0)) return; L.klem[pid] = t + 900; const pk = [0, 0]; let n = 0; do { const d = biter(L, pk, 2200); k.til(pid, { alt: d, forst: n === 0 ? 1 : 0, ferdig: pk[0] >= L.strek.length - 1 && (!L.strek.length || pk[1] >= L.strek[L.strek.length - 1].p.length) ? 1 : 0 }); } while (L.strek.length && !(pk[0] === L.strek.length - 1 && pk[1] >= L.strek[pk[0]].p.length) && ++n < 12); return; }
      if (L.fase === 'velg') { if (heltall(v.velg, 0, 1)) velg(k, L, v.velg, t); return; }
      if (Array.isArray(v.d)) for (const e of v.d.slice(0, 60)) {
        if (!Array.isArray(e)) return; const [id, f, b, o, p] = e; if (!heltall(id, 1, 1e6) || !heltall(f, 0, 4) || !heltall(b, 0, 1) || !heltall(o, 0, MAKS) || typeof p !== 'string' || p.length > 3800 || p.length % 2 || !/^[\w-]+$/.test(p)) return;
        const s = L.strek[L.strek.length - 1], brukt = blekk(L.strek);
        if (s?.id === id) { if (o !== s.p.length || brukt + p.length > MAKS) return; s.p += p; } else { if (o || p.length < 4 || (s && id < s.id) || brukt + p.length + PER > MAKS) return; L.strek.push({ id, f, b, p }); }
        L.begynt = 1;
      }
      if (v.angre && L.strek[L.strek.length - 1]?.id === v.angre) { L.strek.pop(); this.klipp(L); }
      if (v.visk === 1 && L.strek.length) { L.strek = []; this.klipp(L); k.hendelse({ t: 'visk' }); }
      return;
    }
    if (L.fase !== 'tegn') return;
    if (L.rett.some(r => r[0] === pid)) { if (v.jubel === 1 && t >= (L.klem[pid] || 0)) { L.klem[pid] = t + 900; k.hendelse({ t: 'jubel', p: pid }); } return; }
    if (typeof v.g !== 'string' || t < (L.sist[pid] || 0)) return; const x = v.g.slice(0, 60).replace(/[^\p{L}\p{N} !?.,'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); if (!x) return;
    L.sist[pid] = t + OM; L.prov[pid] = Math.min(999, (L.prov[pid] || 0) + 1); const r = sjekk(L.ord, x);
    if (r === 'rett') { L.rett.push([pid, Math.round(t - L.t0)]); k.til(pid, { g: 'rett', x, plass: L.rett.length }); k.svart(pid); k.hendelse({ t: 'rett', p: pid, n: L.rett.length }); return; }
    k.til(pid, { g: r === 'feil' ? 'feil' : 'nesten', x }); k.hendelse(r === 'feil' ? { t: 'feil', p: pid, x: x.length > 20 ? x.slice(0, 19) + '…' : x } : { t: 'nesten', p: pid });
  },
  klipp(L) { L.iv = 1; for (const p of [L.sendt, L.om]) if (p[0] >= L.strek.length) { p[0] = L.strek.length; p[1] = 0; } },
  tikk(k, L, t) {
    if (L.fase === 'slutt') return t - L.t0 > 1500;
    const slutt = grunn => { L.fase = 'slutt'; L.t0 = t; L.grunn = grunn; }, tg = L.tegner, her = k.pids.includes(tg);
    if (her && k.paa(tg)) L.borte = 0; else L.borte ||= Math.max(1, t);
    const vekk = L.borte && (!her || t - L.borte > (L.fase === 'velg' ? 1500 : BORTE)), andre = gjettere(k, L).filter(k.paa), rett = riktige(k, L);
    if (L.fase === 'velg') { if (vekk) { if (!videre(k, L, t)) slutt('borte'); } else if (t - L.t0 > (L.bytter ? PEN + 600 : VELG)) velg(k, L, k.tilfeldig(2), t); }
    else {
      if (andre.length && andre.every(p => rett.includes(p))) slutt('alle');
      else if (vekk) { if (rett.length ? t - L.borte > 11000 || !her : !videre(k, L, t)) slutt('borte'); }
      else if (!L.begynt && t - L.t0 > TREG && !videre(k, L, t) && t - L.t0 > TREG + 5000) slutt('treg');
      if (L.fase === 'tegn') { const n = L.rekkefolge.length, u = (t - L.t0) / Math.max(1, TID * 1000 - L.t0), vil = Math.min(Math.floor(n * .45), [.32, .48, .62, .74, .84, .92].filter(g => u > g).length); while (L.apne.length < vil) { L.apne.push(L.rekkefolge[L.apne.length]); k.hendelse({ t: 'hint' }); } }
    }
    // Nye streker siden sist, og så en liten bit av det gamle i tilfelle TV-en er lastet på nytt.
    if (L.om[0] >= L.strek.length || (L.om[0] === L.strek.length - 1 && L.om[1] >= L.strek[L.om[0]].p.length)) { L.om = [0, 0]; L.iv = 1; }
    L.ut = [...biter(L, L.sendt, 3000), ...biter(L, L.om, 520)]; L.utIv = L.iv ? L.strek.map(s => s.id) : 0; L.iv = 0;
  },
  tv: (k, L, t) => ({ f: L.fase, p: L.tegner, mk: maske(L), r: riktige(k, L), n: gjettere(k, L).length, d: L.ut || [], ...(L.utIv ? { iv: L.utIv } : {}) }),
  mobil(k, L, pid, t) {
    const felles = { f: L.fase, p: L.tegner, r: riktige(k, L).length, n: gjettere(k, L).length };
    if (pid === L.tegner) { const s = L.strek[L.strek.length - 1]; return { ...felles, jeg: 1, ...(L.fase === 'velg' ? { valg: L.valg.map(i => stor(ORD[i][0])), igjen: Math.max(0, Math.round((L.bytter ? PEN + 600 : VELG) - (t - L.t0))) } : { ord: L.ord < 0 ? '' : stor(ORD[L.ord][0]) }), siste: s ? [s.id, s.p.length, L.strek.length] : [0, 0, 0], skynd: L.fase === 'tegn' && !L.begynt && t - L.t0 > 3500 ? 1 : 0 }; }
    const i = L.rett.findIndex(r => r[0] === pid); return { ...felles, mk: maske(L), ...(i >= 0 ? { plass: i + 1, ord: stor(ORD[L.ord][0]) } : {}) };
  },
  fasit(k, L) {
    const r = riktige(k, L), alle = gjettere(k, L), gi = {};
    for (const p of alle) if (L.prov[p]) gi[p] = 50;
    r.forEach((p, i) => { gi[p] = Math.round((250 + 550 * .8 ** i) / 10) * 10; });
    if (k.pids.includes(L.tegner) && L.begynt) gi[L.tegner] = r.length ? Math.round((200 + 600 * r.length / Math.max(1, alle.length)) / 10) * 10 : 50;
    return { gi, ord: L.ord < 0 ? '' : stor(ORD[L.ord][0]), tegner: L.tegner, rekke: r, n: alle.length, begynt: L.begynt, grunn: L.grunn || 'tid', d: L.strek.map(s => [s.id, s.f, s.b, s.p]) };
  },
};
