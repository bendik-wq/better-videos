// Adjektivspillet: alle finner på adjektiver, ordene havner i en historie om dem selv, én leser høyt, og alle stemmer på det morsomste.
// Alt skjer i én omgang med egne deler (L.f): skriv → les (side −1 er tittelen) → stem.
// Hemmelig: hvem som skrev hva og hvilken luke som er tyveri, helt til ordet spretter fram. TV-en får aldri vite hvem som stemte på hva før fasiten.
import { boy, grunnform, rens, stygt } from './boy.js';
import { HISTORIER, lukene, side, frase } from './historier.js';
import { MORO } from './ord.js';
export const T = { skriv: 32000, minst: 5000, tittel: 3800, ord: 1100, mellom: 850, pust: 900, stem: 14000, etter: 1000 }; // ms
export const P = { ord: 60, leser: 100, traff: 80, trost: 50, tyv: 150 };
export const HINT = ['Et adjektiv som passer på en gammel ost', 'Et flott adjektiv', 'Noe du ville sagt om en fjert', 'Hvordan er en våt hund?', 'Beskriv en nisse på do', 'Noe man helst ikke vil være', 'Hvordan er bestemors ullsokker?', 'Et ord som passer på en slimete frosk', 'Hvordan føles det å få sokker i gave?', 'Beskriv en ribbe som har ligget en uke', 'Et ord for en som snorker', 'Hvordan er et troll om morgenen?', 'Noe man kan si om en dårlig danser', 'Et ord som er moro å si høyt', 'Hvordan er lufta i bilen etter tre timer?', 'Beskriv en skikkelig stygg julegenser', 'Et ord for en konge uten bukser', 'Hvordan er en forelsket elg?', 'Beskriv naboens katt', 'Noe man kan si om lutefisk', 'Et ord for en som spiser tolv kaker', 'Hvordan ser en snømann ut i mai?'];

const LANG = biter => biter.reduce((n, b) => n + (typeof b === 'string' ? b : b[0]).length, 0), ORD = biter => biter.filter(b => typeof b !== 'string');
const POPP = i => T.ord + i * T.mellom, sett = (L, nr) => Math.round(Math.max(7000, Math.min(12500, 3600 + LANG(L.biter[nr]) * 62))); // så lenge står en side hvis ingen trykker
const start = (k, L, f, t, varer) => { Object.assign(L, { f, fra: Math.round(t), til: Math.round(t + varer) }); k.hendelse({ t: 'del', f }); };
const poeng = (k, p) => k.spiller(p)?.poeng || 0, REAK = ['haha', 'æsj', 'åh'], kanNeste = (L, u) => L.s >= 0 && u > POPP(ORD(L.biter[L.s]).length - 1) + T.pust;

// Fordeler ordene på lukene: først ett fra hver, så ett til fra hver, til historien er full. Er det for få, fyller Nissen på.
function bygg(k, L) {
  const h = HISTORIER[L.h], luker = lukene(h), folk = k.pids.filter(p => L.ord[p]?.length), stokker = {}, valgt = []; for (const p of folk) stokker[p] = k.stokk([...L.ord[p]]);
  for (let r = 0; r < 4; r++) for (const p of k.stokk([...folk])) if (stokker[p][r] && valgt.length < luker.length) valgt.push([p, stokker[p][r]]);
  while (valgt.length < luker.length) { const o = MORO[k.tilfeldig(MORO.length)]; if (!valgt.some(v => v[1] === o)) valgt.push([null, o]); }
  L.luker = k.stokk(valgt);
  const her = k.pids.filter(k.paa), alle = her.length ? her : k.pids, lest = (k.show.adjLes ||= []), nye = alle.filter(p => !lest.includes(p)); if (!nye.length) lest.length = 0;
  L.leser = (nye.length ? nye : alle)[k.tilfeldig((nye.length ? nye : alle).length)] || null; if (L.leser) lest.push(L.leser);
  const med = (k.show.adjMed ||= {}), rolle = k.stokk([...k.pids]).sort((a, b) => (a === L.leser) - (b === L.leser) || !!k.paa(b) - !!k.paa(a) || (med[a] || 0) - (med[b] || 0)).slice(0, 3); for (const p of rolle) med[p] = (med[p] || 0) + 1; // de som ikke har vært med før, går foran
  L.rolle = { A: rolle[0] || null, B: rolle[1] || null, C: rolle[2] || null }; L.navn = {}; for (const x of 'ABC') L.navn[x] = L.rolle[x] ? k.spiller(L.rolle[x]).navn : 'Kullnissen';
  L.biter = h.s.map((_, i) => side(h, i, L.navn, (l, form) => boy(L.luker[l][1], form)));
  L.fraser = luker.map((l, i) => frase(l, L.navn, boy(L.luker[i][1], l.form)));
  const mulig = luker.map((l, i) => i).filter(i => L.luker[i][0] && luker[i].side > 0), i = mulig.length ? mulig[k.tilfeldig(mulig.length)] : -1;
  if (i >= 0) { const tyv = L.luker[i][0], offer = k.pids.filter(p => p !== tyv).sort((a, b) => poeng(k, b) - poeng(k, a))[0], sum = Math.min(P.tyv, Math.floor(poeng(k, offer) / 10) * 10); L.tyv = sum >= 10 ? [i, tyv, offer, sum] : [i, tyv, null, P.tyv]; }
  const egne = L.luker.map((_, i) => i).filter(i => L.luker[i][0]); L.kand = egne.length ? egne : L.luker.map((_, i) => i); L.nissen = L.kand[k.tilfeldig(L.kand.length)];
}
const nySide = (k, L, t) => { L.s++; L.popp = 0; start(k, L, 'les', t, L.s < 0 ? T.tittel : sett(L, L.s)); if (L.s >= 0) k.hendelse({ t: 'side', s: L.s }); };
const kanStemme = (k, L, p) => L.kand.some(i => L.luker[i][0] !== p);

export default {
  id: 'adjektiv', navn: 'Adjektivspillet', regel: 'Finn på rare adjektiver. De havner i en historie om dere, og den morsomste vinner!',
  tid: Math.ceil((T.skriv + T.tittel + 6 * 12500 + T.stem + T.etter) / 1000) + 3, fasitTid: 13, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) { const h = k.trekk(HISTORIER.length, 'historie'), n = Math.max(1, k.pids.length); return { f: 'skriv', fra: 0, til: T.skriv, h, per: Math.max(2, Math.min(4, Math.ceil(lukene(HISTORIER[h]).length / n))), frø: k.tilfeldig(HINT.length), ord: {}, prov: {}, vent: {}, stem: {}, s: -2, popp: 0 }; },
  apent: () => ({}),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    if (REAK.includes(v.reak) && L.f === 'les' && t > (L.vent[pid] || 0)) { L.vent[pid] = Math.round(t + 900); k.hendelse({ t: 'reak', p: pid, r: v.reak }); }
    if (L.f === 'skriv' && typeof v.ord === 'string') {
      const mine = (L.ord[pid] ||= []), o = grunnform(rens(v.ord)).slice(0, 24); if (mine.length >= L.per) return;
      if (o.length < 2 || !/[aeiouyæøåé]/.test(o)) return k.til(pid, { feil: 'tomt' }); if (stygt(o)) return k.til(pid, { feil: 'stygt' }); if (mine.includes(o)) return k.til(pid, { feil: 'ditt', ord: o });
      if (L.prov[pid] !== o && Object.values(L.ord).some(l => l.includes(o))) { L.prov[pid] = o; return k.til(pid, { feil: 'tatt', ord: o }); } // sender man det en gang til, går det likevel
      mine.push(o); k.til(pid, { ok: o }); k.hendelse({ t: 'ord', p: pid, n: mine.length });
    }
    if (L.f === 'les' && pid === L.leser && v.neste === L.s && kanNeste(L, t - L.fra)) L.til = Math.min(L.til, Math.round(t));
    if (L.f === 'stem' && Number.isInteger(v.stem) && L.kand.includes(v.stem) && L.luker[v.stem][0] !== pid) { if (L.stem[pid] === undefined) k.hendelse({ t: 'stemt', p: pid }); L.stem[pid] = v.stem; }
  },
  tikk(k, L, t) {
    const her = k.pids.filter(k.paa), u = t - L.fra, kort = ms => { L.til = Math.min(L.til, Math.round(t + ms)); };
    if (L.f === 'skriv') { if (u > T.minst && her.length && her.every(p => (L.ord[p]?.length || 0) >= L.per)) kort(1200); if (t >= L.til) { bygg(k, L); nySide(k, L, t); } return false; }
    if (L.f === 'les') {
      const ord = L.s >= 0 ? ORD(L.biter[L.s]) : []; while (L.popp < ord.length && u >= POPP(L.popp)) { const i = ord[L.popp++][1], tyv = L.tyv?.[0] === i && !L.tatt; if (tyv) L.tatt = 1; k.hendelse({ t: 'popp', i, p: L.luker[i][0], ...(tyv ? { tyv: L.tyv.slice(1) } : {}) }); }
      if (t < L.til) return false; if (L.s < L.biter.length - 1) { nySide(k, L, t); return false; } start(k, L, 'stem', t, T.stem); return false;
    }
    const kan = her.filter(p => kanStemme(k, L, p)); if (kan.every(p => L.stem[p] !== undefined)) kort(T.etter); return t >= L.til;
  },
  tv(k, L, t) {
    const u = t - L.fra, m = { f: L.f, ig: Math.max(0, Math.round(L.til - t)), tot: L.til - L.fra }, finnes = p => k.pids.includes(p) ? p : null;
    if (L.f === 'skriv') return { ...m, per: L.per, ord: Object.fromEntries(k.pids.map(p => [p, L.ord[p]?.length || 0])) };
    const h = HISTORIER[L.h]; Object.assign(m, { navn: h.navn, sett: h.sett, ting: h.s[L.s]?.[2] ?? h.ting, s: L.s, n: h.s.length, leser: finnes(L.leser) });
    if (L.f === 'les' && L.s >= 0) {
      let i = 0; m.bit = L.biter[L.s].map(b => typeof b === 'string' ? b : i++ < L.popp ? [b[0], b[1], finnes(L.luker[b[1]][0])] : [b[0].length, b[1]]); // et ord som ikke har sprettet fram, er bare en lengde
      m.gjor = {}; for (const x of h.s[L.s][1].split(' ')) { const [hvem, hva] = x.split(':'), p = finnes(L.rolle[hvem]); if (p) m.gjor[p] = hva; } if (L.tatt && L.biter[L.s].some(b => b[1] === L.tyv[0] && typeof b !== 'string')) m.tyv = L.tyv;
    } else if (L.f === 'les') m.med = Object.values(L.rolle).filter(finnes);
    if (L.f === 'stem') Object.assign(m, { kort: L.kand.map(i => [i, ...L.fraser[i], finnes(L.luker[i][0])]), stemt: k.pids.filter(p => L.stem[p] !== undefined) });
    return m;
  },
  mobil(k, L, pid, t) {
    const u = t - L.fra, m = { f: L.f, ig: Math.max(0, Math.round(L.til - t)), tot: L.til - L.fra };
    if (L.f === 'skriv') { const mine = L.ord[pid] || []; return { ...m, per: L.per, ord: mine, hint: HINT[(L.frø + Math.max(0, k.pids.indexOf(pid)) * 5 + mine.length * 3) % HINT.length] }; }
    if (L.f === 'les') {
      Object.assign(m, { navn: HISTORIER[L.h].navn, s: L.s, n: L.biter.length, leser: k.pids.includes(L.leser) ? L.leser : null }); if (L.s < 0) return m; const ord = ORD(L.biter[L.s]).slice(0, L.popp);
      if (pid === L.leser) { let i = 0; m.kan = kanNeste(L, u) ? 1 : 0; m.bit = L.biter[L.s].map(b => typeof b === 'string' ? b : i++ < L.popp ? [b[0]] : [0]); }
      m.mitt = ord.filter(b => L.luker[b[1]][0] === pid).map(b => b[0]); if (L.tatt && ord.some(b => b[1] === L.tyv[0]) && (L.tyv[1] === pid || L.tyv[2] === pid)) m.tyv = L.tyv.slice(1); return m;
    }
    return { ...m, kort: L.kand.filter(i => L.luker[i][0] !== pid).map(i => [i, ...L.fraser[i]]), valgt: L.stem[pid] ?? null };
  },
  fasit(k, L) {
    if (!L.luker) bygg(k, L);
    const her = k.pids, st = {}, traff = {}, brukt = {}, gi = {}, fikk = {}; for (const p of her) { const i = L.stem[p]; if (i !== undefined && L.kand.includes(i) && L.luker[i][0] !== p) (st[i] ||= []).push(p); }
    const noen = Object.keys(st).length > 0, n = i => (st[i]?.length || 0) + (i === L.nissen && (her.length < 4 || !noen) ? 1 : 0), maks = Math.max(...L.kand.map(n)); // er dere få, stemmer Nissen også, så det blir en vinner
    const topp = L.kand.filter(i => n(i) === maks).slice(0, 3); for (const i of L.kand) if (her.includes(L.luker[i][0])) fikk[L.luker[i][0]] = (fikk[L.luker[i][0]] || 0) + n(i); for (const [p] of L.luker) if (p) brukt[p] = (brukt[p] || 0) + 1;
    const mest = Math.max(1, ...Object.values(fikk)), verdi = Math.round(Math.max(60, Math.min(300, 900 / mest)) / 10) * 10; for (const i of topp) for (const p of st[i] || []) traff[p] = 1;
    const hvem = {}; for (const p of her) { const r = hvem[p] = [fikk[p] || 0, brukt[p] || 0, p === L.leser && L.s >= 0 ? 1 : 0, traff[p] || 0, 0]; gi[p] = r[0] * verdi + r[1] * P.ord + r[2] * P.leser + r[3] * P.traff + (!r[1] && L.ord[p]?.length ? P.trost : 0); }
    const flytt = []; let tyv = null; if (L.tyv && L.tatt && her.includes(L.tyv[1])) { const [, p, offer, sum] = L.tyv, o = her.includes(offer) ? offer : null; gi[p] += sum; hvem[p][4] = sum; if (o) { gi[o] -= sum; hvem[o][4] = -sum; flytt.push([o, p, sum]); } tyv = [p, o, sum]; }
    const kort = i => [...L.fraser[i], her.includes(L.luker[i][0]) ? L.luker[i][0] : null, n(i), (st[i] || []).slice(0, 40)];
    return { gi, navn: HISTORIER[L.h].navn, sett: HISTORIER[L.h].sett, topp: topp.map(kort), rest: L.kand.filter(i => !topp.includes(i) && n(i)).sort((a, b) => n(b) - n(a)).slice(0, 5).map(kort), nissen: her.length < 4 || !noen ? L.fraser[L.nissen][1] : '', verdi, hvem, tyv, flytt, leser: her.includes(L.leser) ? L.leser : null, hele: L.biter.map(b => b.map(x => typeof x === 'string' ? x : [x[0], her.includes(L.luker[x[1]][0]) ? L.luker[x[1]][0] : null])) };
  },
};
