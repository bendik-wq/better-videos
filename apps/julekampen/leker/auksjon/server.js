// Nissens auksjon: en pakke med hemmelig verdi, ett hint til hver, og en pris som bare stiger. Hold fingeren nede for å bli med, slipp for å gi deg.
const VIS = 6500, LUKK = 1600, TAK = 1200, STIGER = 17000, NAADE = 250, LIKT = 120, SLAG = 2700; // ms, bortsett fra taket (poeng)
const LAV = q => q === 2 ? -600 : -400, HOY = q => q === 2 ? 1500 : 1200;
// Hvor ofte hver type pakke dukker opp: [andel, minst, mest]. Alt går i steg på 50.
const FORDELING = q => q === 2 ? [[.24, -600, -100], [.12, 100, 400], [.34, 450, 900], [.3, 950, 1500]] : [[.22, -400, -50], [.16, 50, 300], [.37, 350, 700], [.25, 750, 1200]];
const trekk = (k, q) => { let r = k.rnd(); for (const [a, l, h] of FORDELING(q)) if ((r -= a) < 0) return l + 50 * k.tilfeldig((h - l) / 50 + 1); return HOY(q); };
const SMAK = ['Den rasler svakt.', 'Den veier mer enn 3 kilo.', 'Den er iskald å ta på.', 'Papiret er brukt før.', 'Den lukter litt av furu.', 'Noen har ristet på den.', 'Den er pakket i all hast.', 'Teipen sitter godt.', 'Den er tyngst på den ene siden.', 'Det er snø på lokket.', 'Nissen har skrevet på den selv.', 'Den har ligget på loftet.'];
const nb = n => String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, ' ').replace(/^/, n < 0 ? '−' : '');

// Hvert hint er et sant utsagn om verdien: [type, a, b]. mer: v > a. mindre: v < a. ikke: utenfor a til b. mellom: fra a til b. kull: v > 0.
export const stemmer = ([t, a, b], v) => t === 'mer' ? v > a : t === 'mindre' ? v < a : t === 'ikke' ? v < a || v > b : t === 'mellom' ? v >= a && v <= b : t === 'kull' ? v > 0 : false;
export const hintTekst = ([t, a, b]) => t === 'mer' ? `Verdt mer enn ${nb(a)}` : t === 'mindre' ? `Verdt mindre enn ${nb(a)}` : t === 'ikke' ? `Ikke mellom ${nb(a)} og ${nb(b)}` : t === 'mellom' ? `Mellom ${nb(a)} og ${nb(b)}` : 'Det er IKKE kull';
function lagHint(k, v, q) {
  const l = LAV(q), h = HOY(q), ut = [];
  for (let x = l; x <= h; x += 100) {
    if (x < v && v - x <= 600 && x > l) ut.push(['mer', x]); if (x > v && x - v <= 600 && x < h) ut.push(['mindre', x]);
    for (const b of [400, 500, 600]) { if (x + b > h) continue; if (v < x || v > x + b) ut.push(['ikke', x, x + b]); else if (b > 400) ut.push(['mellom', x, x + b]); }
  }
  if (v > 0) ut.push(['kull']);
  // Én av hver type etter tur, så de første spillerne ikke får det samme.
  const bunker = k.stokk(['mer', 'mindre', 'ikke', 'mellom', 'kull']).map(t => k.stokk(ut.filter(x => x[0] === t))), rekke = [];
  while (bunker.some(b => b.length)) for (const b of bunker) if (b.length) rekke.push(b.pop());
  return rekke;
}
const pris = t => Math.min(TAK, Math.floor(Math.max(0, t - VIS) / STIGER * TAK / 10) * 10);
const inne = (k, L) => k.pids.filter(p => L.sp[p]?.s === 1);

export default {
  id: 'auksjon', navn: 'Nissens auksjon', regel: 'Hold inne for å by, slipp for å gi deg. Sist inne kjøper pakka. Gull eller kull?',
  tid: 30, fasitTid: 9, spenn: 2.6, antall: 3, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) {
    const v = trekk(k, k.q), h = lagHint(k, v, k.q), smak = k.stokk(SMAK);
    // s: 0 utenfor, 1 med, 2 har gitt seg. slipp: når fingeren gikk opp, -1 når den er nede. ut: prisen da de ga seg
    return { q: k.q, v, sp: Object.fromEntries(k.stokk(k.pids).map((p, i) => [p, { s: 0, slipp: 0, ut: 0, rop: 0, hint: h[i % h.length], smak: smak[i % smak.length] }])), sist: 0, sistRop: 0, vinner: '', pris: 0, slutt: 0, lodd: [], slag: 0 };
  },
  apent: L => ({ lav: LAV(L.q), hoy: HOY(L.q), tak: TAK, vis: VIS, stor: L.q === 2 ? 1 : 0 }),
  inn(k, L, pid, v, t) {
    const p = Object.hasOwn(L.sp, pid) ? L.sp[pid] : null; if (!p || !v || typeof v !== 'object') return;
    if (v.hold === 1 || v.hold === 0) {
      if (L.slutt || p.s === 2) return;
      if (v.hold) { if (p.s === 1) p.slipp = -1; else if (t < VIS + LUKK) { p.s = 1; p.slipp = -1; } }
      else if (p.s === 1 && p.slipp < 0) p.slipp = Math.round(t);
    } else if ((v.rop === 0 || v.rop === 1 || v.rop === 2) && p.s !== 1 && t > VIS + LUKK && t >= p.rop && t >= L.sistRop + 220) { p.rop = t + 1800; L.sistRop = t; k.hendelse({ t: 'rop', p: pid, i: v.rop }); } // de som er ute, kan rope til salen
  },
  tikk(k, L, t) {
    if (L.slutt) { for (const [i, ms] of [[1, 150], [2, 850], [3, 1600]]) if (L.slag < i && t > L.slutt + ms) { L.slag = i; k.hendelse({ t: 'slag', i }); } return t > L.slutt + SLAG; }
    const med = inne(k, L), ut = [], apen = t < VIS + LUKK; let nedtelling = Math.ceil((VIS - t) / 1000);
    if (nedtelling >= 0 && nedtelling < 4 && nedtelling !== L.ned) { L.ned = nedtelling; k.hendelse({ t: 'ned', i: nedtelling }); }
    for (const id of med) { const p = L.sp[id]; if (p.slipp < 0 && !k.paa(id)) p.slipp = Math.round(t); if (p.slipp >= 0 && t - p.slipp >= NAADE) ut.push(id); }
    if (apen) { for (const id of ut) { L.sp[id].s = 0; if (t > VIS) L.sist = Math.max(L.sist, pris(L.sp[id].slipp)); } return; } // til budene lukkes, kan alle ombestemme seg
    if (!L.lukket) { L.lukket = 1; k.hendelse({ t: 'lukket', n: med.length - ut.length }); }
    const igjen = med.filter(p => !ut.includes(p)), naa = pris(t), ferdig = (vinner, pr) => { L.vinner = vinner; L.pris = pr; L.slutt = Math.round(t); };
    // Slapp de siste nøyaktig samtidig, trekkes det mellom dem. Ellers vinner den som holdt lengst.
    let lodd = []; if (!igjen.length && ut.length) { const sist = Math.max(...ut.map(p => L.sp[p].slipp)); lodd = ut.filter(p => sist - L.sp[p].slipp <= LIKT); }
    for (const id of ut) if (!lodd.includes(id)) { const p = L.sp[id]; p.s = 2; p.ut = pris(p.slipp); L.sist = Math.max(L.sist, p.ut); k.hendelse({ t: 'ut', p: id, v: p.ut }); }
    if (igjen.length === 1) return ferdig(igjen[0], L.sist);
    if (lodd.length === 1) return ferdig(lodd[0], L.sist);
    if (naa >= TAK && igjen.length) lodd = igjen;
    if (lodd.length) { const pr = naa >= TAK && igjen.length ? TAK : Math.min(...lodd.map(p => pris(L.sp[p].slipp))), v = lodd[k.tilfeldig(lodd.length)]; for (const id of lodd) if (id !== v) { L.sp[id].s = 2; L.sp[id].ut = pr; } L.lodd = lodd; k.hendelse({ t: 'lodd', p: v, n: lodd.length }); return ferdig(v, pr); }
    if (!igjen.length) { ferdig('', 0); k.hendelse({ t: 'ingen' }); }
  },
  tv(k, L, t) {
    return { f: L.slutt ? 2 : t < VIS ? 0 : 1, pris: L.slutt ? L.pris : pris(t), start: Math.max(0, Math.round(VIS - t)), apen: !L.slutt && t < VIS + LUKK ? 1 : 0, slag: L.slag, vinner: L.vinner, sp: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(p => [p, L.sp[p].s === 2 ? [2, L.sp[p].ut] : [L.sp[p].s]])) };
  },
  mobil(k, L, pid, t) {
    const p = L.sp[pid]; if (!p) return null;
    return { f: L.slutt ? 2 : t < VIS ? 0 : 1, hint: hintTekst(p.hint), regel: p.hint, smak: p.smak, s: p.s, ut: p.ut, pris: L.slutt ? L.pris : pris(t), start: Math.max(0, Math.round(VIS - t)), apen: !L.slutt && t < VIS + LUKK ? 1 : 0, igjen: inne(k, L).length, slag: L.slag, vinner: L.vinner === pid ? 1 : 0, solgt: L.vinner ? 1 : 0, rop: Math.max(0, Math.round(p.rop - t)) };
  },
  fasit(k, L) {
    if (!L.slutt) { const med = inne(k, L); if (med.length) { L.vinner = med[k.tilfeldig(med.length)]; L.pris = L.sist; } } // skal ikke skje, men fristen bestemmer
    const v = k.pids.includes(L.vinner) ? L.vinner : '', gi = {}, netto = L.v - L.pris, ute = {}, nese = [], trost = [];
    for (const p of k.pids) { const s = L.sp[p]; if (!s || p === v || s.s !== 2) continue; ute[p] = s.ut; gi[p] = 0;
      if (s.ut >= 100) { gi[p] += s.ut >= 300 ? 150 : 100; trost.push(p); }
      if (v && netto < 0) { gi[p] += 150; nese.push(p); } }
    if (v) gi[v] = Math.max(-1000, -k.spiller(v).poeng, Math.min(1500, netto));
    return { gi, v: L.v, vinner: v, pris: L.pris, netto: v ? gi[v] : 0, ute, nese, trost, lodd: L.lodd.length, hint: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(p => [p, hintTekst(L.sp[p].hint)])) };
  },
};
export const ROP = ['Altfor dyrt!', 'Gi deg, da!', 'Kjør på!'];
export { nb, FORDELING, VIS, LUKK, TAK };
