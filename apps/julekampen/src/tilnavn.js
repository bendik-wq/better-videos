// Adjektivene: hver spiller får ett foran navnet, som «Grådige Kari» eller «Lynraske Ola». Det regnes ut etter hver runde av det folk faktisk har gjort,
// sammenlignet med de andre i rommet. Ren logikk på S, uten nett og klokke, så den kan prøves for seg selv i test/tilnavn.mjs.
// Ordene skal tåle å stå på både femåringer og besteforeldre: de kan erte litt, men aldri såre. Grunnen skal passe etter både «Kari» og «Du», altså uten «seg» og «sin».
const tall = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), sek = n => n.toFixed(1).replace('.', ',').replace(',0', '');

export const nyStat = () => ({ stj: 0, tapt: 0, rett: 0, rask: 0 }); // stjålet, tapt i ran, riktige svar og ganger raskest. Resten kommer til etter hvert
export const tell = (S, p, k, n = 1) => { const s = S.spillere[p]?.stat; if (s) s[k] = (s[k] || 0) + n; };

// Et spørsmål med fasit: hvem svarte, hvor fort, og hvem bommet.
export function tellSvar(S, vinnere) {
  for (const p of S.lekMed || Object.keys(S.spillere)) {
    const s = S.svar[p]; tell(S, p, 'kn'); if (!s) { tell(S, p, 'stum'); continue; }
    tell(S, p, 'tn'); tell(S, p, 'sek', (s.brukt || 0) / 1000); tell(S, p, 'andel', Math.min(1, (s.brukt || 0) / (S.varighet || 1))); if (!vinnere.includes(p)) tell(S, p, 'feil');
  }
}
export const tellSatset = (S, p, n) => tell(S, p, n > 0 ? 'gv' : 'gt', Math.abs(n)); // vunnet og tapt på å satse
// En hel runde er over. S.rundePluss er det hver spiller fikk i den.
export function tellRunde(S, type, { kunnskap, satsing } = {}) {
  const alle = Object.keys(S.spillere), sum = p => S.rundePluss?.[p] || 0, L = alle.filter(p => p in (S.rundePluss || {})).sort((a, b) => sum(b) - sum(a)); S.beste = null; if (L.length < 2) return;
  const topp = sum(L[0]), bunn = sum(L.at(-1)); if (topp <= 0 || topp === bunn) return;
  const forst = L.filter(p => sum(p) === topp), sist = L.filter(p => sum(p) === bunn), to = L.filter(p => sum(p) !== topp), andre = to.filter(p => sum(p) === sum(to[0]));
  S.beste = { type, forst: forst.length < 3 && forst.length < L.length / 2 ? forst : [], andre: andre.length === 1 && forst.length === 1 && sum(andre[0]) > 0 ? andre : [], sist: L.length > 3 && sist.length === 1 ? sist : [] };
  if (MESTER[type]) for (const p of S.beste.forst) if (S.spillere[p].stat) S.spillere[p].stat.mester = [type, S.r];
  if (kunnskap || satsing) return;
  for (const p of L) { const bedre = L.filter(q => sum(q) > sum(p)).length, likt = L.filter(q => sum(q) === sum(p)).length - 1; tell(S, p, 'lek'); tell(S, p, 'lp', 1 - (bedre + likt / 2) / (L.length - 1)); if (!bedre) tell(S, p, 'best'); if (sum(p) === bunn) tell(S, p, 'sist'); }
}

// Den som vinner en runde, får gjerne et ord som passer til akkurat den leken.
export const MESTER = {
  quiz: 'Lærde', sant: 'Skeptiske', naermest: 'Presise', flertall: 'Folkelige', slede: 'Spreke', bloff: 'Overbevisende', lys: 'Smidige', husk: 'Konsentrerte', snoball: 'Kampklare', lykke: 'Iskalde',
  auksjon: 'Handlekraftige', bank: 'Rike', bilde: 'Skarpsynte', delen: 'Praktiske', delstjel: 'Beregnende', duell: 'Modige', egne: 'Musikalske', finn: 'Årvåkne', flaate: 'Sjødyktige', hjul: 'Lykkelige', hvem: 'Innsiktsfulle', isflak: 'Stødige',
  kanon: 'Treffsikre', kart: 'Bereiste', laat: 'Musikalske', pakke: 'Pakkeglade', rakett: 'Høytflyvende', rampe: 'Lure', regn: 'Nevenyttige', rein: 'Reinlige', skihopp: 'Svevende', skrot: 'Oppfinnsomme', tegn: 'Kunstneriske', tema: 'Allsidige', tikk: 'Kaldblodige', tyver: 'Listige',
  dyr: 'Dyrekjære', tog: 'Sporsikre', utstilling: 'Velstelte', baesj: 'Møkkheldige', drink: 'Smakfulle', adjektiv: 'Ordrike',
  promp: 'Gassfylte', borg: 'Urokkelige', lava: 'Brannsikre', krig: 'Taktiske', kunst: 'Klussete', oppuss: 'Hendige', skroll: 'Skjermglade', tavla: 'Belærte', hundre: 'Folkekjære',
};
// Alt det andre: når det gjelder (krav), hvor mye av det spilleren har (x), hva som er en tydelig forskjell (per), og grunnen folk får lese.
const TREKK = [
  { k: 'tyv', ord: ['Grådige', 'Tyvaktige', 'Langfingrede', 'Frekke'], krav: m => m.stj >= 200, x: m => m.stj, per: m => 220 + 45 * m.r, fordi: m => `har stjålet ${tall(m.stj)} poeng` },
  { k: 'robbet', ord: ['Stakkars', 'Rause', 'Godtroende'], krav: m => m.tapt >= 250, x: m => m.tapt, per: m => 300 + 70 * m.r, fordi: m => `er blitt robbet for ${tall(m.tapt)} poeng` },
  { k: 'klok', ord: ['Kloke', 'Allvitende', 'Skarpe'], krav: m => m.rett >= 3 && m.rett / m.kn >= .6, x: m => m.rett / m.kn, per: () => .3, fordi: m => `har svart riktig ${m.rett} av ${m.kn} ganger` },
  { k: 'glod', ord: ['Glødende', 'Ustoppelige'], krav: m => m.rekke >= 4, x: m => m.rekke, per: () => 2.4, fordi: m => `har ${m.rekke} riktige på rad` },
  { k: 'rask', ord: ['Lynraske', 'Kvikke', 'Kjappe'], krav: m => m.tn >= 2 && m.feil / m.kn < .6, x: m => m.tn ? 1 - m.andel / m.tn : 0, per: () => .16, fordi: m => `svarer på ${sek(m.sek / m.tn)} sekunder` },
  { k: 'treg', ord: ['Grundige', 'Bedagelige', 'Tenksomme'], krav: m => m.tn >= 2, x: m => m.tn ? m.andel / m.tn : 0, per: () => .19, fordi: m => `bruker ${sek(m.sek / m.tn)} sekunder på hvert svar` },
  { k: 'skraa', ord: ['Skråsikre', 'Overivrige', 'Impulsive'], krav: m => m.feil >= 2 && m.tn > 0 && m.feil / m.kn >= .5 && m.andel / m.tn < m.snittAndel - .04, x: m => m.feil / Math.max(1, m.kn) + (m.snittAndel - (m.tn ? m.andel / m.tn : 1)), per: () => .3, fordi: () => 'svarer fort, og helst feil' },
  { k: 'fantasi', ord: ['Fantasifulle', 'Kreative', 'Optimistiske'], krav: m => m.feil >= 2 && m.feil / m.kn >= .4, x: m => m.feil / Math.max(1, m.kn), per: () => .34, fordi: m => `har funnet på ${m.feil} svar helt selv` },
  { k: 'drom', ord: ['Drømmende', 'Søvnige', 'Fjerne'], krav: m => m.stum >= 2, x: m => m.stum / Math.max(1, m.kn), per: () => .3, fordi: m => `har glemt å svare ${m.stum} ganger` },
  { k: 'sats', ord: ['Spillegale', 'Vågale', 'Dristige'], krav: m => m.sats >= 2, x: m => m.sats, per: m => 1 + .3 * m.r, fordi: m => `har satset ${m.sats} ganger` },
  { k: 'flaks', ord: ['Heldige', 'Gullkantede'], krav: m => m.gv - m.gt >= 400, x: m => m.gv - m.gt, per: m => 900 + 140 * m.r, fordi: m => `har vunnet ${tall(m.gv - m.gt)} poeng på å satse` },
  { k: 'dum', ord: ['Dumdristige', 'Våghalsede'], krav: m => m.gt - m.gv >= 300, x: m => m.gt - m.gv, per: m => 800 + 130 * m.r, fordi: m => `har tapt ${tall(m.gt - m.gv)} poeng på å satse` },
  { k: 'forsiktig', ord: ['Forsiktige', 'Nøkterne', 'Sparsommelige'], krav: m => m.sjanse >= 3 && m.tatt / m.sjanse <= .25, x: m => m.sjanse ? 1 - m.tatt / m.sjanse : 0, per: () => .45, fordi: m => `har takket nei til ${m.sjanse - m.tatt} sjanser` },
  { k: 'lumsk', ord: ['Lumske', 'Slue', 'Utspekulerte'], krav: m => m.lumsk >= 2, x: m => m.lumsk, per: m => .6 + .12 * m.r, fordi: m => `har spilt ${m.lumsk} stygge kort` },
  { k: 'vern', ord: ['Skuddsikre', 'Påpasselige'], krav: m => m.vern >= 1, x: m => m.vern, per: () => .8, fordi: () => 'hadde vakthund da tyven kom' },
  { k: 'kastet', ord: ['Omplasserte', 'Etterspurte'], krav: m => m.kastet >= 1, x: m => m.kastet, per: () => .7, fordi: m => m.kastet > 1 ? `har blitt kastet ut av laget ${m.kastet} ganger` : 'ble kastet ut av laget' },
  { k: 'romt', ord: ['Glatte', 'Unnslupne'], krav: m => m.romt >= 1, x: m => m.romt, per: () => 1.1, fordi: () => 'rømte fra Julemarsvinet' },
  { k: 'sekk', ord: ['Kidnappede', 'Sekkekledde'], krav: m => m.sekk >= 1, x: m => m.sekk, per: () => 1.2, fordi: () => 'havnet i sekken til Julemarsvinet' },
  { k: 'bloff', ord: ['Troverdige', 'Oppdiktede'], krav: m => m.lurt >= 2, x: m => m.lurt, per: () => 1.6, fordi: m => `har lurt ${m.lurt} med en bløff` },
  { k: 'seig', ord: ['Seige', 'Sprettne', 'Ustanselige'], krav: m => m.n > 2 && m.klatret >= Math.max(2, m.n * .3), x: m => m.klatret, per: m => Math.max(1.4, m.n * .3), fordi: m => `har klatret ${m.klatret} plasser` },
  { k: 'leder', ord: ['Majestetiske', 'Suverene'], krav: m => m.n > 1 && m.plass === 1 && m.ledet >= 2, x: m => m.ledet / Math.max(1, m.r), per: () => .42, fordi: m => `har ledet ${m.ledet} runder` },
  { k: 'bak', ord: ['Ukuelige', 'Tålmodige'], krav: m => m.n > 2 && m.plass === m.n && m.bakerst >= 2, x: m => m.bakerst / Math.max(1, m.r), per: () => .5, fordi: () => 'ligger sist, men kjemper videre' },
  { k: 'finger', ord: ['Fingernemme', 'Spreke', 'Ferme'], krav: m => m.best >= 2, x: m => m.lek ? m.lp / m.lek : .5, per: () => .3, fordi: m => `har vunnet ${m.best} leker` },
  { k: 'vimse', ord: ['Vimsete', 'Fomlete'], krav: m => m.sist >= 2 && m.lp / m.lek < .4, x: m => m.lek ? 1 - m.lp / m.lek : .5, per: () => .34, fordi: m => `har havnet bakerst i ${m.sist} leker` },
  { k: 'hopp', ord: ['Uberegnelige', 'Vinglete'], krav: m => m.r >= 4 && m.n > 3 && m.sving >= 1.2, x: m => m.sving, per: () => .8, fordi: () => 'spretter opp og ned på tavla' },
  { k: 'snill', ord: ['Snille', 'Fredelige', 'Uskyldige'], krav: m => m.r >= 3 && !m.stj && !m.lumsk && m.snittStj >= 120, x: m => m.stj || m.lumsk ? 0 : 1, per: () => 1.1, fordi: () => 'har ikke stjålet et eneste poeng' },
];
const ROLIGE = ['Stødige', 'Blide', 'Lune', 'Trivelige', 'Trauste', 'Muntre', 'Gemyttlige', 'Koselige', 'Lystige', 'Hyggelige', 'Rolige', 'Godmodige', 'Vennlige', 'Festlige', 'Solide', 'Fornøyde', 'Jevne', 'Sindige', 'Folkekjære', 'Rutinerte', 'Vittige', 'Elskverdige', 'Tapre', 'Høflige', 'Veloppdragne'];
const TELLERE = ['stj', 'tapt', 'rett', 'rask', 'kn', 'feil', 'stum', 'tn', 'sek', 'andel', 'sats', 'sjanse', 'tatt', 'gv', 'gt', 'lumsk', 'vern', 'lurt', 'lek', 'lp', 'best', 'sist', 'romt', 'sekk', 'kastet'];

function maal(S, pids, p) {
  const s = S.spillere[p].stat || {}, l = S.logg || [], n = pids.length, plasser = l.map(x => 1 + pids.filter(q => (x[q] ?? 0) > (x[p] ?? 0)).length), plass = plasser.at(-1) || 1;
  const m = { p, n, r: Math.max(1, l.length), plass, klatret: Math.max(0, ...plasser) - plass, ledet: l.filter(x => (x[p] ?? 0) > 0 && !pids.some(q => (x[q] ?? 0) > (x[p] ?? 0))).length, bakerst: n > 2 ? plasser.filter(x => x === n).length : 0, sving: plasser.length > 1 ? plasser.slice(1).reduce((a, x, i) => a + Math.abs(x - plasser[i]), 0) / (plasser.length - 1) : 0, rekke: S.spillere[p].rekke || 0, mester: s.mester };
  for (const k of TELLERE) m[k] = s[k] || 0; return m;
}

// Gir alle hvert sitt adjektiv. navn(type) er det leken heter. Lagrer { k, ord, fordi, r } på spilleren, og gir tilbake dem som fikk et nytt, med det mest treffende først.
export function tilnavn(S, navn = t => t, slutt = false) {
  const pids = Object.keys(S.spillere), M = pids.map(p => maal(S, pids, p)), snitt = f => M.reduce((a, m) => a + f(m), 0) / Math.max(1, M.length), sa = M.filter(m => m.tn), kand = [];
  for (const m of M) { m.snittAndel = sa.length ? sa.reduce((a, q) => a + q.andel / q.tn, 0) / sa.length : .5; m.snittStj = snitt(q => q.stj); }
  const har = p => S.spillere[p].adj, B = S.beste;
  for (const m of M) {
    const legg = (k, ord, poeng, fordi) => { // det samme ordet får sitte litt, men blir gammelt hvis noe annet er like treffende
      const a = har(m.p), tid = a?.k === k ? S.r - a.r : -1; if (!slutt && tid >= 0) poeng += .55 - .3 * tid; if (poeng >= .4) kand.push({ p: m.p, k, ord, poeng, fordi });
    };
    for (const t of TREKK) if (t.krav(m)) { const andre = M.length > 1 ? (M.reduce((a, q) => a + t.x(q), 0) - t.x(m)) / (M.length - 1) : t.x(m) * .4; legg(t.k, t.ord, Math.min(2.2, (t.x(m) - andre) / t.per(m)), t.fordi(m)); }
    if (m.mester && MESTER[m.mester[0]]) { const siden = S.r - m.mester[1]; legg('mester:' + m.mester[0], [MESTER[m.mester[0]]], slutt ? .8 - .05 * siden : siden ? Math.max(.45, 1.1 - .25 * siden) : 2, `var best i «${navn(m.mester[0])}»`); }
    if (B && !slutt) { if (B.andre.includes(m.p)) legg('andre', ['Lovende'], .72, `ble nummer to i «${navn(B.type)}»`); if (B.sist.includes(m.p)) legg('siste', ['Uheldige'], .62, `kom sist i «${navn(B.type)}»`); }
  }
  kand.sort((a, b) => b.poeng - a.poeng); const tatt = new Set(), brukt = new Set(), nye = [];
  const gi = (p, k, ord, fordi) => { const a = har(p), ny = a?.ord !== ord; tatt.add(p); brukt.add(ord); S.spillere[p].adj = { k, ord, fordi, r: a?.k === k ? a.r : S.r }; if (ny) nye.push(p); };
  for (const c of kand) { if (tatt.has(c.p)) continue; const ord = c.ord.find(o => !brukt.has(o)); if (ord) gi(c.p, c.k, ord, c.fordi); }
  for (const m of M) if (!tatt.has(m.p)) { // ingenting stikker seg ut: et rolig ord, og helst det samme som sist
    const a = har(m.p), i = Number(m.p.replace(/\D/g, '')) || 0, L = ROLIGE.map((_, j) => ROLIGE[(i + j) % ROLIGE.length]), ord = a?.k === 'rolig' && !brukt.has(a.ord) ? a.ord : L.find(o => !brukt.has(o)) || L[0];
    gi(m.p, 'rolig', ord, m.plass > 1 && m.plass < m.n ? `ligger støtt på ${m.plass}. plass` : 'er med for å ha det gøy');
  }
  return nye;
}
