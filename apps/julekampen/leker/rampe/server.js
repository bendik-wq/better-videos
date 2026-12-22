// Hvem er rampenissen? Tre lass skal i sleden. Rampenissen lurer kull i sekken, og så skal den avsløres.
// Alt skjer i én omgang med egne deler (L.f): rolle → pakk → aapne (tre ganger) → stem → avsl.
// Hemmelig til avsløringen: L.rampe, L.valg, L.kull, L.kake og L.stem. De skal bare til spilleren selv, aldri til TV-en eller i apent().
const P = { kull: 220, unna: n => n > 1 ? 300 : 440, rett: 600, tatt: 120, rent: 120, kake: 80, gave: 30 };
export const antRampe = n => n >= 20 ? 3 : n >= 9 ? 2 : 1;
export const T = { rolle: 9000, pakk: [8500, 9500, 9500], stem: 21000, sveip: 3600, kand: 3600, sann: 1900, ekte: 3600, luft: 900, ut: 3000 }; // ms
export const takt = n => Math.max(110, Math.min(800, 4700 / n)); // ms mellom hver ting som kommer opp av sekken
const aapneTid = n => T.luft + n * takt(n) + T.ut, halve = n => Math.max(2, Math.ceil(n / 2));
const legg = (o, p) => { o[p] = (o[p] || 0) + 1; };

function start(k, L, f, t, varer) { Object.assign(L, { f, fra: Math.round(t), til: Math.round(t + varer) }); k.hendelse({ t: 'del', f, nr: L.nr }); }
function nyttLass(k, L, t) {
  L.nr++; L.valg = {}; L.sekk = ''; L.res = null; const alle = k.stokk(k.pids), n = halve(alle.length);
  // Andre lass er halve gjengen, og tredje lass er resten (fylt opp hvis det er oddetall). Da får alle være med minst én gang.
  L.mann = L.nr === 0 ? alle : L.nr === 1 ? alle.slice(0, n) : (() => { const var_ = L.logg[1].m, ny = alle.filter(p => !var_.includes(p)); return [...ny, ...alle.filter(p => var_.includes(p))].slice(0, Math.max(n, ny.length)); })();
  if (L.nr) L.mann = k.pids.filter(p => L.mann.includes(p)); // fast rekkefølge, så den ikke sier noe
  start(k, L, 'pakk', t, T.pakk[L.nr]);
}
function aapne(k, L, t) {
  const her = L.mann.filter(p => k.pids.includes(p)); let kull = 0, resten = [];
  for (const p of her) { const lur = L.valg[p] === 'l'; if (!lur) { resten.push('g'); if (L.valg[p]) legg(L.gave, p); } else if (L.rampe.includes(p)) { kull++; legg(L.kull, p); L.spor.push([p, L.nr]); } else { resten.push('t'); legg(L.kake, p); } }
  // Stokket, men det første som kommer opp er aldri kull (når det går an), så spenningen varer.
  resten = k.stokk(resten); const forst = resten.length ? [resten.pop()] : []; L.sekk = [...forst, ...k.stokk([...resten, ...Array(kull).fill('k')])].join('');
  const g = L.sekk.split('g').length - 1, n = her.length; L.mann = her; const ok = !kull && g * 2 >= n ? 1 : 0; L.res = { g, t: n - g - kull, k: kull, ok, p: ok ? P.rent : Math.round(g / Math.max(1, n) * 6) * 10 };
  start(k, L, 'aapne', t, aapneTid(Math.max(1, n)));
}
// Et rent lass gir alle snille 120 poeng. Ellers får de litt for hver gave som kom fram (høyst 60).
// De med flest stemmer må opp i lyset: like mange som det er rampenisser, og én ekstra når det er flere av dem eller når det står likt.
function finale(k, L, t) {
  const tell = {}; for (const [p, s] of Object.entries(L.stem)) if (k.pids.includes(p) && k.pids.includes(s)) legg(tell, s);
  const rekke = k.stokk(Object.keys(tell)).sort((a, b) => tell[b] - tell[a]), n = L.n, ta = rekke.slice(0, n > 1 || tell[rekke[1]] === tell[rekke[0]] ? n + 1 : n);
  L.kand = ta.reverse(); L.tell = tell; L.steg = 0; // den med flest stemmer til slutt
  start(k, L, 'avsl', t, T.sveip + L.kand.length * T.kand + T.ekte);
}
const unna = (k, L) => L.rampe.filter(p => k.pids.includes(p) && !L.kand.includes(p));

export default {
  id: 'rampe', navn: 'Hvem er rampenissen?', regel: 'Noen lurer kull i sleden. Hold rollen din hemmelig, følg med på TV-en og stem fram den skyldige!',
  tid: k => { const n = k.pids.length, h = halve(n); return Math.ceil((T.rolle + T.pakk[0] + T.pakk[1] + T.pakk[2] + aapneTid(n) + 2 * aapneTid(h) + T.stem + T.sveip + (antRampe(n) + 1) * T.kand + T.ekte) / 1000) + 2; },
  fasitTid: 11, spenn: 0, antall: 1, minSpillere: 4, hz: 10, mobilHver: 3,
  start(k) {
    const n = antRampe(k.pids.length);
    return { n, rampe: k.stokk(k.pids).slice(0, n), f: 'rolle', nr: -1, fra: 0, til: T.rolle, sett: {}, mann: [], valg: {}, sekk: '', res: null, logg: [], kull: {}, kake: {}, gave: {}, spor: [], felles: 0, stem: {}, gisp: {}, kand: [], tell: {}, steg: 0 };
  },
  apent: L => ({ n: L.n }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    if (v.sett === 1 && L.f === 'rolle') L.sett[pid] = 1;
    if ((v.valg === 'g' || v.valg === 'l') && L.f === 'pakk' && L.mann.includes(pid)) { if (!L.valg[pid]) k.hendelse({ t: 'pakket', p: pid }); L.valg[pid] = v.valg; }
    if (typeof v.stem === 'string' && v.stem !== pid && k.pids.includes(v.stem) && (L.f === 'stem' || (L.f === 'pakk' && L.nr > 0 && !L.mann.includes(pid)))) L.stem[pid] = v.stem;
    if (v.gisp === 1 && ['aapne', 'avsl'].includes(L.f) && t > (L.gisp[pid] || 0)) { L.gisp[pid] = Math.round(t + 900); k.hendelse({ t: 'gisp', p: pid }); }
  },
  tikk(k, L, t) {
    const her = k.pids.filter(k.paa), kort = ms => { L.til = Math.min(L.til, Math.round(t + ms)); }, u = t - L.fra;
    if (L.f === 'rolle') { if (u > 5000 && her.length && her.every(p => L.sett[p])) kort(900); if (t >= L.til) nyttLass(k, L, t); }
    else if (L.f === 'pakk') { const m = L.mann.filter(p => her.includes(p)); if (u > 3500 && m.length && m.every(p => L.valg[p])) kort(1300); if (t >= L.til) aapne(k, L, t); }
    else if (L.f === 'aapne') {
      if (t >= L.til) { L.logg.push({ m: L.mann, ...L.res }); L.felles += L.res.p; if (L.nr < 2) nyttLass(k, L, t); else { L.nr = 3; start(k, L, 'stem', t, T.stem); } }
    } else if (L.f === 'stem') { if (u > 13000 && her.length && her.every(p => L.stem[p])) kort(3000); if (t >= L.til) finale(k, L, t); }
    else return t >= L.til;
  },
  tv(k, L, t) {
    const u = t - L.fra, m = { f: L.f, nr: L.nr, ig: Math.max(0, Math.round(L.til - t)), tot: L.til - L.fra, logg: L.logg };
    if (L.f === 'rolle') m.sett = k.pids.filter(p => L.sett[p]).length;
    if (L.f === 'pakk') Object.assign(m, { mann: L.mann, klar: L.mann.filter(p => L.valg[p]) });
    if (L.f === 'aapne') { const n = L.sekk.length, vist = Math.max(0, Math.min(n, Math.floor((u - T.luft) / takt(n)) + 1)); Object.assign(m, { mann: L.mann, ant: n, vist: u < T.luft ? '' : L.sekk.slice(0, vist), res: u > T.luft + n * takt(n) + 250 ? L.res : null }); }
    if (L.f === 'stem') m.stemt = k.pids.filter(p => L.stem[p] && k.pids.includes(L.stem[p])).length;
    if (L.f === 'avsl') { // kandidatene og sannheten sendes først når de skal vises
      const v = u - T.sveip, i = Math.floor(v / T.kand), n = L.kand.length, kand = v < 0 ? [] : L.kand.slice(0, i + 1);
      m.kand = kand.map((p, j) => ({ p, s: L.tell[p], r: v >= j * T.kand + T.sann ? (L.rampe.includes(p) ? 1 : 0) : null })); if (v >= n * T.kand + 700) m.ekte = unna(k, L);
      m.d = v < 0 ? 'sveip' : v < n * T.kand ? 'kand' : 'ekte';
    }
    return m;
  },
  mobil(k, L, pid, t) {
    const r = L.rampe.includes(pid) ? 1 : 0, m = { f: L.f, nr: L.nr, ig: Math.max(0, Math.round(L.til - t)), tot: L.til - L.fra, r, n: L.n };
    if (r && L.n > 1) m.mk = L.rampe.filter(p => p !== pid && k.pids.includes(p));
    if (L.f === 'pakk' || L.f === 'aapne') m.med = L.mann.includes(pid) ? 1 : 0;
    if (L.f === 'pakk') m.v = L.valg[pid] || null;
    if (L.f === 'aapne') m.res = t - L.fra > T.luft + L.sekk.length * takt(L.sekk.length) + 250 ? L.res : null;
    if (L.f === 'stem' || (L.f === 'pakk' && !m.med)) m.s = L.stem[pid] || null;
    return m;
  },
  fasit(k, L) {
    const her = p => k.pids.includes(p), rampe = L.rampe.filter(her), tatt = L.f === 'avsl' ? L.kand.filter(p => rampe.includes(p)) : [], gi = {}, jegere = [];
    for (const p of k.pids) {
      if (rampe.includes(p)) gi[p] = (L.kull[p] || 0) * P.kull + (tatt.includes(p) ? 0 : P.unna(L.n));
      else { const rett = L.rampe.includes(L.stem[p]); if (rett) jegere.push(p); gi[p] = (rett ? P.rett : 0) + tatt.length * P.tatt + L.felles + (L.kake[p] || 0) * P.kake + (L.gave[p] || 0) * P.gave; }
    }
    return { gi, rampe, tatt, jegere, kand: L.kand.filter(her), logg: L.logg.map(({ g, t, k: q, ok }) => ({ g, t, k: q, ok })), kull: Object.fromEntries(rampe.map(p => [p, L.spor.filter(s => s[0] === p).map(s => s[1] + 1)])), kake: L.kake, stemmer: L.tell };
  },
};
