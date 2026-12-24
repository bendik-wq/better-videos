// «Hagen»: kjæledyret og planten hver spiller har med seg gjennom hele kvelden, på tvers av lekene.
// Ren logikk på S, uten nett og klokke, så den kan prøves for seg selv i test/hage.mjs. tilfeldig(n) gir et heltall fra 0 til n - 1.
// Plantene ligger i S.hage, dyrene i S.show.dyr (delt med dyrelekene). Alt tåler JSON.
import { DYR, HUND, KATT, REV, PINNSVIN, SKUNK, ELG, GRIS, KANIN, adopter } from '../leker/felles/dyr/dyr.js';
import { FRO, STEDER } from '../public/hagetegn.js';
export { FRO };

export const FUNN = { hjem: [10, 30], skog: [30, 60], fjos: [0, 150], stjel: 100, vakt: 40, gull: 300, gullSjanse: 12 };
const PAUSE = ['stilling', 'intro'], SORTER = Object.keys(FRO), r5 = x => Math.round(x / 5) * 5, r10 = x => Math.round(x / 10) * 10;
const hoy = tilfeldig => Math.round(FUNN.fjos[1] * (tilfeldig(151) / 150) ** 1.35); // fjøset: oftest lite, av og til mye
const nyHage = () => ({ nr: 0, id: 0, v: {}, funn: [], hend: [] }); // nr: pausen, id: teller for alt som vises én gang, v: plantene, funn: det dyrene kom hjem med, hend: det som skjer mens pausen varer
const nyPotte = (fro = '') => ({ fro, s: 0, vannet: 0, ute: '', av: '', nytt: [], tjent: 0 }); // s: steget, ute: hvor dyret er sendt, av: hvem som spiste av planten, nytt: beskjeder til mobilen
const med = (S, pid) => typeof pid === 'string' && Object.hasOwn(S.spillere || {}, pid), eier = f => typeof f === 'string' && Object.hasOwn(FRO, f), moden = h => eier(h.fro) && h.s >= FRO[h.fro].vann;
const dyret = (S, pid) => S.show?.dyr?.[pid], dyrenavn = (S, pid) => { const v = dyret(S, pid); return DYR[v?.d]?.navnene[v.n] || 'Dyret'; }, navn = (S, pid) => S.spillere[pid]?.navn || 'noen';
const si = (S, pid, tekst, slag = '', n = 0) => { const h = S.hage.v[pid]; if (h) h.nytt = [...h.nytt, [++S.hage.id, tekst, slag, n]].slice(-4); };
const vis = (S, k, pid, n = 0, paa = '') => { S.hage.hend = [...S.hage.hend, [++S.hage.id, k, pid, n, paa]].slice(-16); };
const gi = (S, pid, n) => { const p = S.spillere[pid], h = S.hage.v[pid], for_ = p.poeng; p.poeng = Math.max(0, for_ + n); if (h) h.tjent += p.poeng - for_; return p.poeng - for_; };
const rivaler = (S, pid) => { const lag = S.spillere[pid].lag; return Object.keys(S.spillere).filter(q => q !== pid && (lag == null || S.spillere[q].lag !== lag)); };
function stokk(a, tilfeldig) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = tilfeldig(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sjeldnest = (liste, antall, tilfeldig) => { const a = liste.map(antall), l = liste.filter((_, i) => a[i] === Math.min(...a)); return l[tilfeldig(l.length)]; };

// Alle som er med, har et dyr og en plante. De som ikke har valgt, får den sorten færrest har.
function sikre(S, tilfeldig) {
  const H = S.hage ||= nyHage(), k = { show: S.show ||= {}, tilfeldig }, alle = Object.keys(S.spillere); k.show.dyr ||= {};
  for (const p of Object.keys(H.v)) if (!S.spillere[p]) delete H.v[p];
  for (const p of alle) {
    if (!DYR[dyret(S, p)?.d]) adopter(k, p, sjeldnest(DYR.map((_, d) => d), d => alle.filter(q => dyret(S, q)?.d === d).length, tilfeldig));
    const h = H.v[p] ||= nyPotte(); if (!eier(h.fro)) { h.fro = eier(h.sist) ? h.sist : sjeldnest(SORTER.slice(0, 4), f => alle.filter(q => H.v[q]?.fro === f).length, tilfeldig); h.s = 0; }
  }
  return H;
}

// I lobbyen: velg dyr og frø, så mange ganger man vil.
export function velg(S, pid, m, tilfeldig) {
  if (!med(S, pid) || !m) return false; let ny = false; const H = S.hage ||= nyHage();
  if (Number.isInteger(m.dyr) && DYR[m.dyr] && dyret(S, pid)?.d !== m.dyr) ny = !!adopter({ show: S.show ||= {}, tilfeldig }, pid, m.dyr);
  if (eier(m.fro) && H.v[pid]?.fro !== m.fro) { (H.v[pid] ||= nyPotte()).fro = m.fro; ny = true; }
  return ny;
}
export const levende = S => { for (const a of Object.values(S.show?.dyr || {})) delete a.sp; }; // nytt show, nytt liv
export function start(S, tilfeldig) { levende(S); const for_ = S.hage?.v || {}, id = S.hage?.id || 0; S.hage = { ...nyHage(), id }; for (const p of Object.keys(S.spillere)) S.hage.v[p] = nyPotte(for_[p]?.fro || for_[p]?.sist); sikre(S, tilfeldig); }

// Én tur for ett dyr. bitt: planter som alt er spist av i denne pausen, så ingen mister mer enn ett steg om gangen.
function tur(S, pid, tilfeldig, bitt) {
  const H = S.hage, h = H.v[pid], { d, fin = 0 } = dyret(S, pid), hvor = STEDER[h.ute] ? h.ute : 'hjem', jeg = dyrenavn(S, pid), mellom = ([a, b]) => a + tilfeldig(b - a + 1), stelt = n => r5(n * (1 + Math.max(-100, Math.min(100, fin)) / 200)); // velstelte dyr finner opptil halvannen gang så mye
  let n = 0, offer = '', ut = '', tekst = '', slag = 'funn';
  if (hvor === 'hjem') { n = Math.max(5, stelt(mellom(FUNN.hjem))); tekst = `${jeg} passet på planten og fant ${n} poeng.`; }
  if (hvor === 'skog') { n = stelt(mellom(FUNN.skog)) + (d === KANIN ? 25 : 0); tekst = `${jeg} fant ${n} poeng i skogen!`; }
  if (hvor === 'fjos') { n = stelt(d === GRIS ? Math.max(hoy(tilfeldig), hoy(tilfeldig)) : hoy(tilfeldig)); if (d === KATT) n = Math.max(n, 50); tekst = n ? `${jeg} fant ${n} poeng i fjøset!` : `${jeg} sovnet i høyet og fant ingenting.`; if (!n) slag = 'tomt'; }
  if (hvor === 'nabo') {
    const l = rivaler(S, pid).filter(q => H.v[q]?.s > 0 && !bitt.has(q)).flatMap(q => H.v[q].fro === 'bonne' ? [q, q, q] : [q]); // alle tyver elsker bønnestengler
    if (!l.length) { ut = 'tom'; n = Math.max(5, stelt(mellom(FUNN.hjem))); tekst = `Naboene hadde ingenting å spise. ${jeg} fant ${n} poeng på veien.`; }
    else {
      offer = l[tilfeldig(l.length)]; const o = H.v[offer], od = dyret(S, offer)?.d, vakt = dyrenavn(S, offer), hos = navn(S, offer);
      ut = o.fro === 'kjott' && moden(o) ? 'planten' : od === HUND ? 'jaget' : !o.ute && d !== REV ? 'jaget' : od === SKUNK && tilfeldig(2) ? 'lukt' : 'spist';
      if (ut === 'spist') {
        o.s--; o.av = pid; bitt.add(offer); n = od === PINNSVIN ? FUNN.stjel / 2 : FUNN.stjel; tekst = od === PINNSVIN ? `${jeg} spiste hos ${hos}, men måtte dele byttet: ${n} poeng.` : `${jeg} spiste av planten til ${hos}! ${n} poeng!`;
        si(S, offer, `${jeg} til ${navn(S, pid)} spiste av planten din!`, 'spist'); if (od === PINNSVIN) si(S, offer, `Men ${vakt} stakk tyven. Halve byttet er ditt!`, 'funn', gi(S, offer, FUNN.stjel / 2));
      } else {
        n = d === KATT ? 50 : 0; slag = n ? 'funn' : 'tomt'; tekst = (ut === 'planten' ? `${jeg} ble bitt i halen av planten til ${hos}!` : ut === 'lukt' ? `${jeg} snudde. Det luktet for vondt hos ${hos}!` : `${jeg} ble jaget av ${vakt} hos ${hos}!`) + (n ? ` Men tok med seg ${n} poeng.` : '');
        si(S, offer, ut === 'planten' ? `Planten din beit ${jeg} i halen!` : ut === 'lukt' ? `${vakt} skremte ${jeg} med lukta!` : `${vakt} jaget ${jeg} fra planten din!`, 'funn', gi(S, offer, o.ute ? 0 : FUNN.vakt));
      }
    }
  }
  const gull = hvor !== 'hjem' && !tilfeldig(FUNN.gullSjanse); if (gull) { n += FUNN.gull; slag = 'gull'; tekst = `GULLFUNN! ${jeg} kom hjem med ${n} poeng!`; }
  h.nytt = [[++H.id, tekst, slag, n], ...h.nytt].slice(0, 4); gi(S, pid, n); return [pid, hvor, n, gull ? 1 : 0, offer, ut];
}
const turer = (S, tilfeldig) => { const bitt = new Set(); return stokk(Object.keys(S.spillere), tilfeldig).map(p => tur(S, p, tilfeldig, bitt)); };

// Kalles én gang når stillingen vises: dyrene kommer hjem fra turen, poengene legges til, og alt er klart til ny vanning.
export function pause(S, tilfeldig) {
  const H = sikre(S, tilfeldig); H.nr++; H.hend = []; for (const h of Object.values(H.v)) { h.av = ''; h.nytt = []; }
  H.funn = turer(S, tilfeldig);
  for (const [p, h] of Object.entries(H.v)) { h.vannet = 0; h.ute = ''; if (dyret(S, p).d === ELG && !moden(h) && !tilfeldig(5)) { h.s++; si(S, p, `${dyrenavn(S, p)} tisset på planten, og den vokste!`, 'funn'); } }
}

// Det mobilen sender: { t: 'hage', dyr | fro | vann | host | send }. Gir true når noe ble endret.
export function inn(S, pid, m, tilfeldig) {
  if (!med(S, pid) || !m || typeof m !== 'object') return false; if (S.fase === 'lobby') return velg(S, pid, m, tilfeldig);
  const h = S.hage?.v?.[pid]; if (!h || !PAUSE.includes(S.fase)) return false; const f = FRO[h.fro];
  if (m.vann) {
    if (!f || h.vannet) return false;
    if (!moden(h)) { h.vannet = 1; h.s++; vis(S, 'vann', pid); return true; }
    if (!f.biter) return false; h.vannet = 1; // en voksen kjøttetende plante biter en rival. Den som leder, er litt mer utsatt
    const l = rivaler(S, pid).filter(q => S.spillere[q].poeng > 0).sort((a, b) => S.spillere[b].poeng - S.spillere[a].poeng); if (!l.length) { si(S, pid, 'Planten glefset, men fant ingen å bite.', 'tomt'); vis(S, 'vann', pid); return true; }
    const q = [l[0], ...l][tilfeldig(l.length + 1)], n = -gi(S, q, -f.biter), a = S.spillere[pid].stat, b = S.spillere[q].stat; gi(S, pid, n); if (a) a.stj += n; if (b) b.tapt += n;
    si(S, pid, `Nam! Planten beit ${navn(S, q)}!`, 'nam', n); si(S, q, `Au! Planten til ${navn(S, pid)} beit deg!`, 'bitt', -n); vis(S, 'bitt', pid, n, q); return true;
  }
  if (m.host) { if (!moden(h) || !f.poeng) return false; const n = gi(S, pid, f.poeng); h.sist = h.fro; h.fro = ''; h.s = 0; h.av = ''; vis(S, 'host', pid, n, h.sist); return true; }
  if (typeof m.fro === 'string') { if (!eier(m.fro) || f && (h.s > 0 || h.fro === m.fro)) return false; h.fro = m.fro; h.s = 0; vis(S, 'fro', pid); return true; } // nytt frø i tom potte, eller ombestemme seg før det spirer
  if (typeof m.send === 'string') { const hvor = Object.hasOwn(STEDER, m.send) ? m.send : ''; if (h.ute === hvor) return false; h.ute = hvor; vis(S, hvor ? 'ut' : 'inn', pid); return true; }
  return false;
}
// Når showet er slutt: dyrene kommer hjem en siste gang, det som er modent høstes, og halvvoksne planter gir sin del.
export function slutt(S, tilfeldig = n => Math.floor(Math.random() * n)) {
  const H = sikre(S, tilfeldig); H.nr++; H.hend = []; H.funn = turer(S, tilfeldig); H.siste = {};
  for (const [p, h] of Object.entries(H.v)) { const f = FRO[h.fro], n = f.poeng ? r10(f.poeng * h.s / f.vann) : moden(h) ? f.biter : 0; H.siste[p] = gi(S, p, n); h.sist = h.fro; h.ute = ''; h.vannet = 0; }
}

// Det alle får se. Lobbyen: { v: { pid: [dyr, navnenr, fin, frø, steg] } }. Stillingen har også med hvem som er ute, bitt av hvem, funnene og det som skjer. Hvor dyrene er sendt, røpes ikke.
export function aapent(S) {
  const H = S.hage; if (!H && !S.show?.dyr || !['lobby', 'stilling'].includes(S.fase)) return undefined; const v = {};
  for (const p of Object.keys(S.spillere)) { const a = dyret(S, p), h = H?.v[p]; v[p] = [a?.d ?? -1, a?.n ?? 0, a?.fin ?? 0, h?.fro || '', h?.s || 0, ...(S.fase === 'stilling' ? [h?.ute ? 1 : 0, h?.av || ''] : [])]; }
  const sp = Object.keys(S.spillere).filter(p => dyret(S, p)?.sp), spok = sp.length ? { sp } : {}; // de som ble middag i Dyreutstillingen, går igjen
  return S.fase === 'lobby' ? { v, ...spok } : { ...spok, nr: H?.nr || 0, v, funn: H?.funn || [], hend: H?.hend || [] };
}
// Det bare spilleren selv får vite.
export function meg(S, pid) {
  const a = dyret(S, pid), h = S.hage?.v?.[pid], d = a ? { d: a.d, n: a.n, fin: a.fin, ...(a.sp && { sp: 1 }) } : {};
  if (S.fase === 'lobby') return { ...d, fro: h?.fro || '' }; if (!h) return undefined; if (S.fase === 'slutt') return { sum: h.tjent, siste: S.hage.siste?.[pid] || 0 };
  return PAUSE.includes(S.fase) ? { ...d, nr: S.hage.nr, fro: h.fro, s: h.s, v: h.vannet, ute: h.ute, nytt: h.nytt, ...(h.av && { av: 1 }) } : undefined;
}
// Hva en robotvenn gjør i hagen nå, ut fra det en mobil får: én ting om gangen, eller null. Noen pauser glemmer den både vanning og tur.
export function robot(m, tilfeldig) {
  const g = m?.meg?.hage; if (!g || m.pause) return null; const f = FRO[g.fro], en = l => l[tilfeldig(l.length)], lat = (g.nr * 7 + String(m.meg.pid).charCodeAt(1) * 3) % 10, send = o => ({ t: 'hage', ...o });
  if (m.fase === 'lobby') return g.d == null ? send({ dyr: tilfeldig(DYR.length) }) : g.fro ? null : send({ fro: en(SORTER) });
  if (!PAUSE.includes(m.fase)) return null; if (!f) return send({ fro: en(SORTER) }); if (g.s >= f.vann && f.poeng) return send({ host: 1 });
  return !g.v && lat < 8 ? send({ vann: 1 }) : !g.ute && lat % 4 ? send({ send: en(Object.keys(STEDER)) }) : null;
}
